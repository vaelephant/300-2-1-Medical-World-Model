#!/usr/bin/env python3
"""HiSAR 思路旁路玩具：层级状态 + FiLM 动作调制一步转移。

不改 packages/ 主训练入口。可接：
  - toy：内置简易动力学
  - hcc：现场 SyntheticGenerator（真实合成 HCC 动力学）
  - dir：已有 SYN*.json 目录（如 artifacts/.../test）

用法（仓库根目录）:
  PYTHONPATH=. python study/hisar_idea_repro/train_toy.py --source hcc --epochs 15 --log-every 0
  PYTHONPATH=. python study/hisar_idea_repro/train_toy.py --source dir \\
      --data-dir artifacts/mwm-c-data-mwm-v1-pipeline-smoke/test --epochs 10
"""

from __future__ import annotations

import argparse
import sys
import time
from dataclasses import dataclass
from pathlib import Path

import torch
from torch import nn
from torch.nn.utils.rnn import pad_sequence
from torch.utils.data import DataLoader, Dataset

ROOT = Path(__file__).resolve().parents[2]
if str(ROOT) not in sys.path:
    sys.path.insert(0, str(ROOT))

from packages.data.dataset import (  # noqa: E402
    TREATMENT_MODALITIES,
    TrajectoryDataset,
    compute_feature_normalizer,
    trajectory_to_tensors,
)
from packages.data.schemas import CLINICAL_FEATURE_KEYS  # noqa: E402
from packages.data.synthetic_generator import SyntheticGenerator  # noqa: E402

# ---------------------------------------------------------------------------
# 层级：变量 → 概念（对齐设计文档 / HCC schema）
# ---------------------------------------------------------------------------

FEATURE_NAMES = tuple(CLINICAL_FEATURE_KEYS)
N_FEAT = len(FEATURE_NAMES)
N_TREAT = len(TREATMENT_MODALITIES)  # one-hot；dose 另计
SYSTEMIC_IDX = TREATMENT_MODALITIES.index("systemic")
NONE_IDX = TREATMENT_MODALITIES.index("none")
TUMOR_SIZE_IDX = FEATURE_NAMES.index("tumor_size_cm")

CONCEPTS: dict[str, tuple[str, ...]] = {
    "tumor_marker": ("afp",),
    "tumor_burden": ("tumor_size_cm", "tumor_number"),
    "liver_function": ("alt", "ast", "tbil", "albumin", "inr"),
    "systemic_labs": ("platelet", "creatinine"),
}
CONCEPT_NAMES = tuple(CONCEPTS.keys())
FEAT_TO_IDX = {n: i for i, n in enumerate(FEATURE_NAMES)}
CONCEPT_INDEX_LISTS = tuple(
    tuple(FEAT_TO_IDX[n] for n in names) for names in CONCEPTS.values()
)


# ---------------------------------------------------------------------------
# Batch / age
# ---------------------------------------------------------------------------


@dataclass
class ToyBatch:
    x: torch.Tensor  # (B, T, F)
    missing: torch.Tensor  # (B, T, F) bool
    age: torch.Tensor  # (B, T, F)
    treat: torch.Tensor  # (B, T, N_TREAT) one-hot
    dose: torch.Tensor  # (B, T, 1)
    delta_t: torch.Tensor  # (B, T) 距上一访视天数
    pad_mask: torch.Tensor  # (B, T) True=有效访视


def compute_field_age(missing: torch.Tensor, delta_t: torch.Tensor) -> torch.Tensor:
    """字段级「距上次非缺失观测」天数 / 90（旁路推导，不改 Schema）。"""
    T, F = missing.shape
    days = torch.cumsum(delta_t.clamp_min(0.0), dim=0)
    age = torch.zeros(T, F)
    last_day = torch.full((F,), -1.0)
    for t in range(T):
        never = last_day < 0
        age[t] = torch.where(never, days[t], days[t] - last_day)
        age[t] = torch.where(never & (~missing[t]), torch.zeros(F), age[t])
        observed = ~missing[t]
        last_day = torch.where(observed, days[t], last_day)
    return age / 90.0


# ---------------------------------------------------------------------------
# 数据：toy / hcc generate / dir
# ---------------------------------------------------------------------------


class ToyTrajectories(Dataset):
    """简易动力学（对照用）。"""

    def __init__(self, n: int = 256, t: int = 8, seed: int = 0):
        g = torch.Generator().manual_seed(seed)
        self.samples = []
        for _ in range(n):
            x = torch.zeros(t, N_FEAT)
            x[0] = torch.randn(N_FEAT, generator=g) * 0.5
            treat = torch.zeros(t, N_TREAT)
            dose = torch.zeros(t, 1)
            delta = torch.full((t,), 30.0)
            missing = torch.rand(t, N_FEAT, generator=g) < 0.15
            for t_i in range(t):
                k = int(torch.randint(0, N_TREAT, (1,), generator=g).item())
                treat[t_i, k] = 1.0
                dose[t_i, 0] = (
                    float(torch.rand(1, generator=g).item()) if k != NONE_IDX else 0.0
                )
                if t_i + 1 < t:
                    growth = 0.08 - (
                        0.12 * dose[t_i, 0] if k == SYSTEMIC_IDX else 0.0
                    )
                    x[t_i + 1] = x[t_i] + torch.randn(N_FEAT, generator=g) * 0.05
                    x[t_i + 1, TUMOR_SIZE_IDX] = x[t_i, TUMOR_SIZE_IDX] + growth
                    x[t_i + 1, TUMOR_SIZE_IDX + 1] = (
                        x[t_i, TUMOR_SIZE_IDX + 1] + 0.5 * growth
                    )
                    x[t_i + 1, 1:6] = x[t_i, 1:6] + 0.02 * torch.randn(
                        5, generator=g
                    )
            age = compute_field_age(missing, delta)
            self.samples.append(
                {
                    "x": x,
                    "missing": missing,
                    "age": age,
                    "treat": treat,
                    "dose": dose,
                    "delta_t": delta,
                    "pad_mask": torch.ones(t, dtype=torch.bool),
                }
            )

    def __len__(self) -> int:
        return len(self.samples)

    def __getitem__(self, i: int):
        return self.samples[i]


def _item_from_tensors(
    features: torch.Tensor,
    missing: torch.Tensor,
    delta_t: torch.Tensor,
    treatment: torch.Tensor,
    length: int,
) -> dict:
    T = int(length)
    x = features[:T].float()
    m = missing[:T].bool()
    dt = delta_t[:T].float()
    tr = treatment[:T].float()
    treat, dose = tr[:, :-1], tr[:, -1:]
    if treat.shape[-1] != N_TREAT:
        # 防御：维度不一致时截断/补齐
        oh = torch.zeros(T, N_TREAT)
        n = min(N_TREAT, treat.shape[-1])
        oh[:, :n] = treat[:, :n]
        treat = oh
    age = compute_field_age(m, dt)
    return {
        "x": x,
        "missing": m,
        "age": age,
        "treat": treat,
        "dose": dose,
        "delta_t": dt,
        "pad_mask": torch.ones(T, dtype=torch.bool),
    }


class HCCTrajectorySet(Dataset):
    """HCC 合成轨迹（内存列表，已标准化）。"""

    def __init__(self, samples: list[dict]):
        self.samples = samples

    def __len__(self) -> int:
        return len(self.samples)

    def __getitem__(self, i: int):
        return self.samples[i]


def build_hcc_from_generator(n: int, seed: int, max_visits: int = 24) -> HCCTrajectorySet:
    gen = SyntheticGenerator(seed=seed, max_visits=max_visits)
    trajs = gen.generate(n)
    raw = [trajectory_to_tensors(tr, max_visits=max_visits) for tr in trajs]
    feats = pad_sequence([r["features"] for r in raw], batch_first=True)
    miss = pad_sequence([r["missing"].float() for r in raw], batch_first=True).bool()
    lengths = torch.tensor([int(r["length"]) for r in raw])
    # pad 位当缺失，不进 normalizer
    pad = torch.arange(feats.shape[1]).unsqueeze(0) >= lengths.unsqueeze(1)
    miss_for_norm = miss | pad.unsqueeze(-1)
    normalizer = compute_feature_normalizer(feats, miss_for_norm, log_afp=True)
    samples = []
    for r in raw:
        x = normalizer.transform(r["features"].unsqueeze(0)).squeeze(0)
        samples.append(
            _item_from_tensors(
                x, r["missing"], r["delta_t"], r["treatment"], int(r["length"])
            )
        )
    return HCCTrajectorySet(samples)


def build_hcc_from_dir(
    data_dir: Path, max_patients: int | None, max_visits: int = 24
) -> HCCTrajectorySet:
    # TrajectoryDataset 只 glob SYN*.json；SYNTEST* 也匹配
    ds = TrajectoryDataset(
        data_dir, max_patients=max_patients, max_visits=max_visits
    )
    ds.fit_normalizer()
    assert ds.normalizer is not None
    samples = []
    for r in ds._cache:
        x = ds.normalizer.transform(r["features"].unsqueeze(0)).squeeze(0)
        samples.append(
            _item_from_tensors(
                x, r["missing"], r["delta_t"], r["treatment"], int(r["length"])
            )
        )
    return HCCTrajectorySet(samples)


def collate(items: list[dict]) -> ToyBatch:
    x = pad_sequence([it["x"] for it in items], batch_first=True)
    missing = pad_sequence(
        [it["missing"].float() for it in items], batch_first=True
    ).bool()
    age = pad_sequence([it["age"] for it in items], batch_first=True)
    treat = pad_sequence([it["treat"] for it in items], batch_first=True)
    dose = pad_sequence([it["dose"] for it in items], batch_first=True)
    delta_t = pad_sequence([it["delta_t"] for it in items], batch_first=True)
    pad_mask = pad_sequence(
        [it["pad_mask"].float() for it in items], batch_first=True
    ).bool()
    # pad 步强制 missing，避免读出假目标
    missing = missing | (~pad_mask).unsqueeze(-1)
    return ToyBatch(
        x=x,
        missing=missing,
        age=age,
        treat=treat,
        dose=dose,
        delta_t=delta_t,
        pad_mask=pad_mask,
    )


# ---------------------------------------------------------------------------
# 模型
# ---------------------------------------------------------------------------


class FiLM(nn.Module):
    def __init__(self, dim: int, cond_dim: int):
        super().__init__()
        self.to_scale_shift = nn.Linear(cond_dim, 2 * dim)

    def forward(self, h: torch.Tensor, cond: torch.Tensor) -> torch.Tensor:
        scale, shift = self.to_scale_shift(cond).chunk(2, dim=-1)
        return h * (1.0 + scale) + shift


class HierarchicalStateEncoder(nn.Module):
    def __init__(self, d: int = 64):
        super().__init__()
        self.id_emb = nn.Embedding(N_FEAT, d)
        self.val_mlp = nn.Sequential(nn.Linear(1, d), nn.SiLU(), nn.Linear(d, d))
        self.miss_emb = nn.Embedding(2, d)
        self.age_proj = nn.Linear(1, d)
        self.concept_proj = nn.ModuleList([nn.Linear(d, d) for _ in CONCEPT_NAMES])
        self.out = nn.Linear(d, d)

    def forward(
        self, x: torch.Tensor, missing: torch.Tensor, age: torch.Tensor
    ) -> torch.Tensor:
        B, T, F = x.shape
        ids = torch.arange(F, device=x.device).view(1, 1, F).expand(B, T, F)
        tok = (
            self.id_emb(ids)
            + self.val_mlp(x.unsqueeze(-1))
            + self.miss_emb(missing.long().clamp(0, 1))
            + self.age_proj(age.unsqueeze(-1))
        )
        concepts = []
        for ci, idxs in enumerate(CONCEPT_INDEX_LISTS):
            c = tok[:, :, list(idxs), :].mean(dim=2)
            concepts.append(self.concept_proj[ci](c))
        return self.out(torch.stack(concepts, dim=2).mean(dim=2))


class FlatStateEncoder(nn.Module):
    def __init__(self, d: int = 64):
        super().__init__()
        self.net = nn.Sequential(
            nn.Linear(N_FEAT * 3, d * 2),
            nn.SiLU(),
            nn.Linear(d * 2, d),
        )

    def forward(
        self, x: torch.Tensor, missing: torch.Tensor, age: torch.Tensor
    ) -> torch.Tensor:
        return self.net(torch.cat([x, missing.float(), age], dim=-1))


class ActionEncoder(nn.Module):
    def __init__(self, d: int = 64):
        super().__init__()
        self.net = nn.Sequential(
            nn.Linear(N_TREAT + 1, d),
            nn.SiLU(),
            nn.Linear(d, d),
        )

    def forward(self, treat: torch.Tensor, dose: torch.Tensor) -> torch.Tensor:
        return self.net(torch.cat([treat, dose], dim=-1))


class OneStepWorldModel(nn.Module):
    def __init__(self, mode: str = "hier", d: int = 64):
        super().__init__()
        self.mode = mode
        self.state_enc = (
            HierarchicalStateEncoder(d) if mode == "hier" else FlatStateEncoder(d)
        )
        self.act_enc = ActionEncoder(d)
        self.film = FiLM(d, d)
        self.dyn = nn.Sequential(
            nn.Linear(d + 1, d), nn.SiLU(), nn.Linear(d, d)
        )
        self.readout = nn.Linear(d, N_FEAT)

    def encode_state(self, batch: ToyBatch) -> torch.Tensor:
        return self.state_enc(batch.x, batch.missing, batch.age)

    def encode_action(self, batch: ToyBatch) -> torch.Tensor:
        return self.act_enc(batch.treat, batch.dose)

    def step(
        self, s: torch.Tensor, a: torch.Tensor, delta_t: torch.Tensor
    ) -> torch.Tensor:
        h = self.film(s, a)
        dt = torch.log1p(delta_t.clamp_min(0.0)).unsqueeze(-1)
        return self.dyn(torch.cat([h, dt], dim=-1))

    def forward(self, batch: ToyBatch):
        """一步：用 visit t 预测 t+1；间隔取 delta_t[t+1]（距上一访视）。"""
        s = self.encode_state(batch)
        a = self.encode_action(batch)
        # 有效转移：t 与 t+1 都是真实访视
        step_ok = batch.pad_mask[:, :-1] & batch.pad_mask[:, 1:]
        s_next = self.step(s[:, :-1], a[:, :-1], batch.delta_t[:, 1:])
        pred = self.readout(s_next)
        target = batch.x[:, 1:]
        valid = (~batch.missing[:, 1:]) & step_ok.unsqueeze(-1)
        return pred, target, valid


# ---------------------------------------------------------------------------
# 训练 / 绘图
# ---------------------------------------------------------------------------


def _count_params(model: nn.Module) -> tuple[int, int]:
    total = sum(p.numel() for p in model.parameters())
    trainable = sum(p.numel() for p in model.parameters() if p.requires_grad)
    return total, trainable


def _grad_norm(model: nn.Module) -> float:
    norms = [
        p.grad.detach().norm(2) for p in model.parameters() if p.grad is not None
    ]
    if not norms:
        return 0.0
    return float(torch.norm(torch.stack(norms), 2).item())


@torch.no_grad()
def _epoch_diagnostics(model: OneStepWorldModel, batch: ToyBatch) -> dict[str, float]:
    model.eval()
    pred, target, valid = model(batch)
    err = (pred - target).square()
    abs_err = (pred - target).abs()
    mse = float(err[valid].mean().item()) if valid.any() else float(err.mean().item())
    mae = (
        float(abs_err[valid].mean().item())
        if valid.any()
        else float(abs_err.mean().item())
    )
    s = model.encode_state(batch)
    a = model.encode_action(batch)
    per_feat = {}
    for i, name in enumerate(FEATURE_NAMES):
        m = valid[..., i]
        per_feat[name] = (
            float(err[..., i][m].mean().item()) if m.any() else float("nan")
        )
    return {
        "mse": mse,
        "mae": mae,
        "valid_frac": float(valid.float().mean().item()),
        "s_mean": float(s.mean().item()),
        "s_std": float(s.std().item()),
        "a_mean": float(a.mean().item()),
        "a_std": float(a.std().item()),
        "tumor_size_mse": per_feat["tumor_size_cm"],
        "afp_mse": per_feat["afp"],
        "alt_mse": per_feat["alt"],
    }


def train_one(
    mode: str,
    device: torch.device,
    ds: Dataset,
    epochs: int = 20,
    seed: int = 0,
    log_every: int = 1,
    batch_size: int = 32,
    data_tag: str = "toy",
):
    torch.manual_seed(seed)
    dl = DataLoader(ds, batch_size=batch_size, shuffle=True, collate_fn=collate)
    model = OneStepWorldModel(mode=mode, d=64).to(device)
    opt = torch.optim.AdamW(model.parameters(), lr=1e-3, weight_decay=1e-4)
    n_param, n_train = _count_params(model)
    # 估一下平均长度
    lengths = [int(ds[i]["pad_mask"].sum()) for i in range(min(32, len(ds)))]
    avg_t = sum(lengths) / max(len(lengths), 1)

    print("=" * 64)
    print(f"[setup] mode={mode}  device={device}  seed={seed}  source={data_tag}")
    print(
        f"[setup] data: patients={len(ds)}  avg_T≈{avg_t:.1f}  "
        f"features={N_FEAT}  treat_oh={N_TREAT}"
    )
    print(
        f"[setup] batch_size={batch_size}  steps/epoch={len(dl)}  "
        f"epochs={epochs}  lr=1e-3"
    )
    print(f"[setup] params: total={n_param:,}  trainable={n_train:,}")
    if mode == "hier":
        print(f"[setup] concepts={list(CONCEPT_NAMES)}")
    print("=" * 64)

    history: list[dict[str, float]] = []
    best_mse = float("inf")
    t_run0 = time.perf_counter()

    for ep in range(1, epochs + 1):
        model.train()
        t_ep0 = time.perf_counter()
        sum_loss = sum_mae = sum_grad = 0.0
        n_ex = n_steps = n_valid = n_elems = 0

        for step, batch in enumerate(dl, start=1):
            batch = ToyBatch(**{k: v.to(device) for k, v in batch.__dict__.items()})
            pred, target, valid = model(batch)
            err = (pred - target).square()
            abs_err = (pred - target).abs()
            loss = err[valid].mean() if valid.any() else err.mean()
            mae = abs_err[valid].mean() if valid.any() else abs_err.mean()

            opt.zero_grad()
            loss.backward()
            gnorm = _grad_norm(model)
            opt.step()

            bs = pred.shape[0]
            sum_loss += float(loss.item()) * bs
            sum_mae += float(mae.item()) * bs
            sum_grad += gnorm
            n_ex += bs
            n_steps += 1
            n_valid += int(valid.sum().item())
            n_elems += int(valid.numel())

            if log_every > 0 and (step % log_every == 0 or step == len(dl)):
                print(
                    f"[{mode}] ep {ep:02d}/{epochs}  step {step:02d}/{len(dl)}  "
                    f"batch_mse={loss.item():.4f}  batch_mae={mae.item():.4f}  "
                    f"grad_norm={gnorm:.4f}  valid={valid.float().mean().item():.2%}"
                )

        model.eval()
        with torch.no_grad():
            diag_items = [ds[i] for i in range(min(64, len(ds)))]
            diag_batch = collate(diag_items)
            diag_batch = ToyBatch(
                **{k: v.to(device) for k, v in diag_batch.__dict__.items()}
            )
            diag = _epoch_diagnostics(model, diag_batch)

        ep_mse = sum_loss / max(n_ex, 1)
        ep_mae = sum_mae / max(n_ex, 1)
        ep_grad = sum_grad / max(n_steps, 1)
        ep_sec = time.perf_counter() - t_ep0
        improved = ep_mse < best_mse - 1e-6
        if improved:
            best_mse = ep_mse
        marker = " *" if improved else ""

        print("-" * 64)
        print(
            f"[{mode}] epoch {ep:02d}/{epochs} done in {ep_sec:.2f}s{marker}\n"
            f"  train_mse={ep_mse:.4f}  train_mae={ep_mae:.4f}  "
            f"best_mse={best_mse:.4f}\n"
            f"  avg_grad_norm={ep_grad:.4f}  "
            f"obs_coverage={n_valid / max(n_elems, 1):.2%}\n"
            f"  diag(n≤64): mse={diag['mse']:.4f}  mae={diag['mae']:.4f}  "
            f"valid={diag['valid_frac']:.2%}\n"
            f"  latent: s_mean={diag['s_mean']:+.4f}  s_std={diag['s_std']:.4f}  "
            f"a_mean={diag['a_mean']:+.4f}  a_std={diag['a_std']:.4f}\n"
            f"  per-feat mse: afp={diag['afp_mse']:.4f}  "
            f"alt={diag['alt_mse']:.4f}  tumor_size={diag['tumor_size_mse']:.4f}"
        )
        history.append(
            {
                "epoch": float(ep),
                "mse": ep_mse,
                "mae": ep_mae,
                "best_mse": best_mse,
                "grad": ep_grad,
                "sec": ep_sec,
            }
        )

    model.eval()
    with torch.no_grad():
        b0 = collate([ds[0]])
        b0 = ToyBatch(**{k: v.to(device) for k, v in b0.__dict__.items()})
        s = model.encode_state(b0)[:, 0]
        a_sys = torch.zeros(1, N_TREAT, device=device)
        a_sys[0, SYSTEMIC_IDX] = 1.0
        a_none = torch.zeros(1, N_TREAT, device=device)
        a_none[0, NONE_IDX] = 1.0
        dose1 = torch.ones(1, 1, device=device)
        dose0 = torch.zeros(1, 1, device=device)
        dt = torch.tensor([30.0], device=device)
        x_sys = model.readout(model.step(s, model.act_enc(a_sys, dose1), dt))
        x_none = model.readout(model.step(s, model.act_enc(a_none, dose0), dt))
        delta_tumor = (x_sys[0, TUMOR_SIZE_IDX] - x_none[0, TUMOR_SIZE_IDX]).item()

    total_sec = time.perf_counter() - t_run0
    print("=" * 64)
    print(f"[{mode}] finished in {total_sec:.2f}s  epochs={epochs}  source={data_tag}")
    print(
        f"[{mode}] mse: first={history[0]['mse']:.4f} → "
        f"last={history[-1]['mse']:.4f}  best={best_mse:.4f}"
    )
    print(
        f"[{mode}] ablation tumor_size  systemic={x_sys[0, TUMOR_SIZE_IDX].item():.3f}  "
        f"none={x_none[0, TUMOR_SIZE_IDX].item():.3f}  Δ(sys-none)={delta_tumor:+.3f}"
    )
    print(
        f"[{mode}] (合成假设参考: systemic 常更抑制肿瘤；旁路玩具非临床结论)"
    )
    print("=" * 64)
    return model, history


def save_mse_curves_svg(
    summaries: dict[str, list[dict[str, float]]],
    out_path: Path,
    title_suffix: str = "",
) -> Path:
    colors = {"hier": "#2563eb", "flat": "#ea580c"}
    all_mse = [h["mse"] for hist in summaries.values() for h in hist]
    y_min, y_max = min(all_mse), max(all_mse)
    pad = max((y_max - y_min) * 0.08, 1e-4)
    y0, y1 = y_min - pad, y_max + pad
    n_ep = max(len(h) for h in summaries.values())
    W, H, L, R, T, B = 720, 420, 64, 24, 48, 48
    pw, ph = W - L - R, H - T - B

    def x_of(ep: float) -> float:
        return L + (ep - 1) / max(n_ep - 1, 1) * pw

    def y_of(v: float) -> float:
        return T + (1.0 - (v - y0) / (y1 - y0)) * ph

    title = "Train MSE · hier vs flat" + (f" · {title_suffix}" if title_suffix else "")
    parts = [
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" '
        f'role="img" aria-label="{title}">',
        f'<rect width="{W}" height="{H}" fill="#ffffff"/>',
        f'<text x="{L}" y="28" font-family="system-ui,sans-serif" '
        f'font-size="16" fill="#111">{title}</text>',
        f'<text x="{L}" y="44" font-family="system-ui,sans-serif" '
        f'font-size="11" fill="#666">lower is better · research toy</text>',
        f'<line x1="{L}" y1="{T}" x2="{L}" y2="{T+ph}" stroke="#333" stroke-width="1.5"/>',
        f'<line x1="{L}" y1="{T+ph}" x2="{L+pw}" y2="{T+ph}" stroke="#333" stroke-width="1.5"/>',
    ]
    for i in range(5):
        v = y0 + (y1 - y0) * i / 4
        yy = y_of(v)
        parts.append(
            f'<line x1="{L}" y1="{yy:.1f}" x2="{L+pw}" y2="{yy:.1f}" '
            f'stroke="#e5e5e5" stroke-width="1"/>'
        )
        parts.append(
            f'<text x="{L-8}" y="{yy+4:.1f}" text-anchor="end" '
            f'font-family="system-ui,sans-serif" font-size="11" '
            f'fill="#555">{v:.3f}</text>'
        )
    for ep in sorted({1, max(1, n_ep // 2), n_ep}):
        xx = x_of(ep)
        parts.append(
            f'<text x="{xx:.1f}" y="{T+ph+20}" text-anchor="middle" '
            f'font-family="system-ui,sans-serif" font-size="11" '
            f'fill="#555">{ep}</text>'
        )
    parts.append(
        f'<text x="{L+pw/2}" y="{H-10}" text-anchor="middle" '
        f'font-family="system-ui,sans-serif" font-size="12" fill="#333">epoch</text>'
    )
    legend_x, legend_y = L + pw - 120, T + 8
    for i, (mode, hist) in enumerate(summaries.items()):
        color = colors.get(mode, "#333")
        pts = " ".join(f"{x_of(h['epoch']):.1f},{y_of(h['mse']):.1f}" for h in hist)
        parts.append(
            f'<polyline fill="none" stroke="{color}" stroke-width="2.5" points="{pts}"/>'
        )
        for h in hist:
            parts.append(
                f'<circle cx="{x_of(h["epoch"]):.1f}" cy="{y_of(h["mse"]):.1f}" '
                f'r="3" fill="{color}"/>'
            )
        ly = legend_y + i * 18
        parts.append(
            f'<line x1="{legend_x}" y1="{ly}" x2="{legend_x+24}" y2="{ly}" '
            f'stroke="{color}" stroke-width="2.5"/>'
        )
        parts.append(
            f'<text x="{legend_x+30}" y="{ly+4}" font-family="system-ui,sans-serif" '
            f'font-size="12" fill="#111">{mode}</text>'
        )
    parts.append("</svg>")
    out_path.parent.mkdir(parents=True, exist_ok=True)
    out_path.write_text("\n".join(parts), encoding="utf-8")
    return out_path


def load_dataset(args) -> tuple[Dataset, str]:
    if args.source == "toy":
        return ToyTrajectories(n=args.n, t=8, seed=args.seed), "toy"
    if args.source == "hcc":
        print(f"[data] generating {args.n} HCC synthetic trajectories (seed={args.seed})…")
        ds = build_hcc_from_generator(args.n, args.seed, max_visits=args.max_visits)
        return ds, f"hcc-gen n={args.n}"
    if args.source == "dir":
        if not args.data_dir:
            raise SystemExit("--source dir 需要 --data-dir")
        path = Path(args.data_dir)
        print(f"[data] loading JSON from {path} …")
        ds = build_hcc_from_dir(path, max_patients=args.n, max_visits=args.max_visits)
        return ds, f"dir:{path.name} n={len(ds)}"
    raise SystemExit(f"unknown source: {args.source}")


def main():
    p = argparse.ArgumentParser()
    p.add_argument(
        "--source",
        choices=("toy", "hcc", "dir"),
        default="hcc",
        help="toy=内置简易动力学; hcc=SyntheticGenerator; dir=已有 SYN*.json",
    )
    p.add_argument(
        "--data-dir",
        type=str,
        default="",
        help="--source dir 时的轨迹目录",
    )
    p.add_argument("--n", type=int, default=256, help="患者数（dir 时为上限）")
    p.add_argument("--max-visits", type=int, default=24)
    p.add_argument("--mode", choices=("hier", "flat", "both"), default="both")
    p.add_argument("--epochs", type=int, default=15)
    p.add_argument("--seed", type=int, default=0)
    p.add_argument("--batch-size", type=int, default=32)
    p.add_argument(
        "--log-every",
        type=int,
        default=1,
        help="每多少 step 打 batch 日志；0=只打 epoch",
    )
    p.add_argument(
        "--plot",
        type=str,
        default="study/hisar_idea_repro/mse_curves.svg",
        help="MSE 曲线 SVG；空字符串不画",
    )
    args = p.parse_args()

    if torch.backends.mps.is_available():
        device = torch.device("mps")
    elif torch.cuda.is_available():
        device = torch.device("cuda")
    else:
        device = torch.device("cpu")

    print(f"[env] torch={torch.__version__}  device={device}")
    ds, data_tag = load_dataset(args)

    modes = ("hier", "flat") if args.mode == "both" else (args.mode,)
    summaries: dict[str, list[dict[str, float]]] = {}
    for m in modes:
        _, hist = train_one(
            m,
            device,
            ds,
            epochs=args.epochs,
            seed=args.seed,
            log_every=args.log_every,
            batch_size=args.batch_size,
            data_tag=data_tag,
        )
        summaries[m] = hist

    if len(summaries) > 1:
        print("\n" + "#" * 64)
        print(f"[compare] hier vs flat  source={data_tag}")
        for m, hist in summaries.items():
            print(
                f"  {m:4s}  last={hist[-1]['mse']:.4f}  "
                f"best={hist[-1]['best_mse']:.4f}  "
                f"Δmse(first→last)={hist[-1]['mse'] - hist[0]['mse']:+.4f}"
            )
        print("#" * 64)

    if args.plot and summaries:
        out = save_mse_curves_svg(
            summaries, Path(args.plot), title_suffix=data_tag
        )
        print(f"[plot] wrote {out.resolve()}")


if __name__ == "__main__":
    main()

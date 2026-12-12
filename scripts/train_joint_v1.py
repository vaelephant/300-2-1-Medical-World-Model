"""
TSD · MWM 1.0 Joint Training.

从 MWM-D 完整 checkpoint 初始化，
执行 O + D + P 端到端联合训练。

保持 MWM-D checkpoint 兼容格式，
便于复用现有 Benchmark 和 Simulation。
"""

from __future__ import annotations

import argparse
import json
import random
import time
from pathlib import Path

import torch

from packages.data.dataset import (
    FeatureNormalizer,
)

from packages.data.schemas import (
    CLINICAL_FEATURE_KEYS,
)

from packages.data.msp_dataset import (
    create_msp_loaders,
    resolve_msp_patient_ids,
)

from packages.training.benchmark_provenance import (
    dataset_sha256,
    json_sha256,
)

from packages.world_model.joint_v1 import (
    JointWorldModelV1,
)

from packages.world_model.checkpoint_io import (
    mwm_d_payload,
    mwm_d_dynamics_only_payload,
)

from packages.training.joint_engine_v1 import (
    build_joint_optimizer,
    train_joint_epoch,
    validate_joint,
)

from packages.training.dynamics_metrics import (
    evaluate_dynamics,
)

from packages.training.time_consistency import (
    evaluate_time_consistency,
)

from packages.training.io import save_json

from packages.training.live_monitor import (
    atomic_json,
)

from scripts.train_observation import (
    resolve_device,
)


def save_checkpoint(
    path,
    model,
    config,
    normalizer,
    epoch,
    val_loss,
):
    """
    原子保存，避免训练中断造成
    best.pt 文件损坏。
    """

    temporary = path.with_suffix(".tmp")

    torch.save(
        mwm_d_payload(
            model,
            config=config,
            normalizer_state=normalizer,
            epoch=epoch,
            val_loss=val_loss,
        ),
        temporary,
    )

    temporary.replace(path)


def main():

    parser = argparse.ArgumentParser()

    parser.add_argument(
        "--config",
        type=Path,
        required=True,
    )

    args = parser.parse_args()

    cfg = json.loads(
        args.config.read_text(
            encoding="utf-8"
        )
    )

    training = cfg["training"]

    epochs = int(training["epochs"])
    batch_size = int(training["batch_size"])
    patience = int(training["patience"])
    gradient_clip = float(
        training["gradient_clip"]
    )

    if min(epochs, batch_size, patience) < 1:
        raise ValueError(
            "Invalid training configuration"
        )

    if not 0 < gradient_clip < float("inf"):
        raise ValueError(
            "Invalid gradient clip"
        )

    data_path = Path(cfg["data"])
    source_path = Path(cfg["checkpoint"])
    out = Path(cfg["output"])

    if out.exists():
        raise RuntimeError(
            f"Output already exists: {out}"
        )

    # ==========================================
    # 1. 加载预训练世界模型
    # ==========================================

    print("[01] Loading pretrained MWM-D")

    model, checkpoint = (
        JointWorldModelV1.from_checkpoint(
            source_path,
            **cfg["loss"],
        )
    )

    source_config = checkpoint["config"]

    if source_config.get(
        "treatment_alignment"
    ) != "previous_visit":
        raise RuntimeError(
            "Treatment alignment mismatch"
        )

    if source_config["feature_keys"] != list(
        CLINICAL_FEATURE_KEYS
    ):
        raise RuntimeError(
            "Feature schema mismatch"
        )

    seed = source_config["seed"]

    random.seed(seed)
    torch.manual_seed(seed)

    device = resolve_device(
        cfg.get("device", "auto")
    )

    model.to(device)

    # ==========================================
    # 2. 数据集一致性校验
    # ==========================================

    print("[02] Validating dataset")

    max_patients = source_config.get(
        "max_patients"
    )

    patient_ids = resolve_msp_patient_ids(
        data_path,
        max_patients=max_patients,
    )

    hash_ids = (
        patient_ids
        if max_patients is not None
        else None
    )

    data_hash = dataset_sha256(
        data_path,
        patient_ids=hash_ids,
    )

    if source_config.get(
        "training_dataset_sha256"
    ) != data_hash:
        raise RuntimeError(
            "Training dataset mismatch"
        )

    bundle = create_msp_loaders(
        data_path,
        batch_size=batch_size,
        seed=seed,
        max_patients=max_patients,
    )

    source_splits = json.loads(
        (
            source_path.parent
            / "splits.json"
        ).read_text(encoding="utf-8")
    )

    if bundle["split_ids"] != source_splits:
        raise RuntimeError(
            "Patient split mismatch"
        )

    saved_normalizer = checkpoint["normalizer"]

    current_normalizer = (
        bundle["normalizer"].state_dict()
    )

    for key in ("mean", "std"):

        if not torch.equal(
            saved_normalizer[key],
            current_normalizer[key],
        ):
            raise RuntimeError(
                f"Normalizer mismatch: {key}"
            )

    if (
        saved_normalizer["log_afp"]
        != current_normalizer["log_afp"]
    ):
        raise RuntimeError(
            "AFP transform mismatch"
        )

    normalizer = (
        FeatureNormalizer.from_state_dict(
            saved_normalizer
        )
    )

    loaders = bundle["loaders"]

    # ==========================================
    # 3. 构建联合优化器
    # ==========================================

    print("[03] Building joint optimizer")

    optimizer = build_joint_optimizer(
        model,
        **cfg["optimizer"],
        weight_decay=training["weight_decay"],
    )

    config = {
        **source_config,

        # 保持现有推理加载器兼容。
        "model": "MWM-D",
        "version": "1.0.0-candidate",
        "training_stage": "joint_v1",
        "joint_training": True,
        "encoder_frozen": False,
        "latent_cache": False,
        "latent_cache_summary": {},
        "time_weight": 0.0,
        "clinical_weight": model.lambda_pred,
        "clinical_horizon": model.rollout_steps,
        "clinical_decay": model.clinical_decay,
        "clinical_loss_type": "mse",
        "selection_metric": "clinical",
        "source_checkpoint": str(source_path),
        "source_epoch": checkpoint["epoch"],
        "training_dataset_sha256": data_hash,
        "training_splits_sha256": json_sha256(
            bundle["split_ids"]
        ),
        "epochs": epochs,
        "batch_size": batch_size,
        "patience": patience,
        "device": str(device),
        "joint_config": cfg,
        "parameters": sum(
            p.numel()
            for p in model.parameters()
            if p.requires_grad
        ),
        "frozen_parameters": 0,
        "research_only": True,
    }

    out.mkdir(
        parents=True,
        exist_ok=False,
    )

    save_json(
        out / "config.json",
        config,
    )

    save_json(
        out / "splits.json",
        bundle["split_ids"],
    )

    # ==========================================
    # 4. Epoch 0：保留原模型
    # ==========================================

    print("[04] Evaluating Epoch 0")

    initial = validate_joint(
        model,
        loaders["val"],
        device,
    )

    initial_loss = float(
        initial["total_loss"]
    )

    best_loss = initial_loss
    best_epoch = 0
    stale = 0

    save_checkpoint(
        out / "best.pt",
        model,
        config,
        saved_normalizer,
        epoch=0,
        val_loss=best_loss,
    )

    history = [{
        "epoch": 0,
        "val_loss": initial_loss,
        "val_clinical_loss": initial_loss,
        "best": True,
    }]

    atomic_json(
        out / "history.json",
        history,
    )

    print(
        f"Epoch 000 | "
        f"Initial Clinical MSE={initial_loss:.6f}"
    )

    # ==========================================
    # 5. 联合训练
    # ==========================================

    print("[05] Joint training started")

    for epoch in range(1, epochs + 1):

        started = time.perf_counter()

        train = train_joint_epoch(
            model,
            loaders["train"],
            optimizer,
            device,
            gradient_clip=gradient_clip,
        )

        val = validate_joint(
            model,
            loaders["val"],
            device,
        )

        val_loss = float(
            val["total_loss"]
        )

        improved = val_loss < best_loss

        if improved:

            best_loss = val_loss
            best_epoch = epoch
            stale = 0

            save_checkpoint(
                out / "best.pt",
                model,
                config,
                saved_normalizer,
                epoch,
                best_loss,
            )

        else:
            stale += 1

        elapsed = (
            time.perf_counter() - started
        )

        row = {
            "epoch": epoch,
            "train_loss": train["loss"],
            "train_obs_loss": train["loss_obs"],
            "train_dyn_loss": train["loss_dyn"],
            "train_pred_loss": train["loss_pred"],
            "grad_obs": train["grad_obs"],
            "grad_dyn": train["grad_dyn"],
            "grad_pred": train["grad_pred"],
            "val_loss": val_loss,
            "val_clinical_loss": val_loss,
            "best": improved,
            "best_epoch": best_epoch,
            "epoch_seconds": elapsed,
        }

        history.append(row)

        atomic_json(
            out / "history.json",
            history,
        )

        print(
            f"Epoch {epoch:03d}/{epochs} | "
            f"Joint={train['loss']:.6f} | "
            f"O={train['loss_obs']:.6f} | "
            f"D={train['loss_dyn']:.6f} | "
            f"P={train['loss_pred']:.6f} | "
            f"Val={val_loss:.6f} | "
            f"Best={best_epoch:03d} | "
            f"Pat={stale}/{patience} | "
            f"{elapsed:.1f}s",
            flush=True,
        )

        if stale >= patience:

            print(
                f"Early stopping at {epoch}"
            )

            break

    # ==========================================
    # 6. 恢复最优模型
    # ==========================================

    print("[06] Restoring best checkpoint")

    best = torch.load(
        out / "best.pt",
        map_location="cpu",
        weights_only=True,
    )

    model.load_state_dict(
        best["model_state"],
        strict=True,
    )

    model.eval()

    # ==========================================
    # 7. 独立测试集评价
    # ==========================================

    print("[07] Final test evaluation")

    test = evaluate_dynamics(
        model,
        loaders["test"],
        device,
        normalizer,
        max_horizon=5,
    )

    test_clinical = validate_joint(
        model,
        loaders["test"],
        device,
    )

    consistency = evaluate_time_consistency(
        model,
        loaders["test"],
        device,
    )

    if dataset_sha256(
        data_path,
        patient_ids=hash_ids,
    ) != data_hash:
        raise RuntimeError(
            "Dataset changed during training"
        )

    improvement = (
        (initial_loss - best_loss)
        / initial_loss * 100
        if initial_loss > 0
        else None
    )

    report = {
        "model": "MWM-D",
        "training_stage": "joint_v1",
        "research_only": True,
        "algorithm": config["algorithm"],
        "best_epoch": best_epoch,
        "initial_val_loss": initial_loss,
        "best_val_loss": best_loss,
        "improvement_pct": improvement,
        "joint_checkpoint_selected": (
            best_epoch > 0
        ),
        "test": test,
        "test_clinical": test_clinical,
        "time_consistency": consistency,
    }

    torch.save(
        mwm_d_dynamics_only_payload(
            model,
            config=config,
            normalizer_state=saved_normalizer,
        ),
        out / "dynamics.pt",
    )

    save_json(
        out / "evaluation.json",
        report,
    )

    print("=" * 65)
    print("TSD MWM 1.0 JOINT TRAINING COMPLETE")
    print("=" * 65)

    print("Initial Val:", initial_loss)
    print("Best Val:", best_loss)
    print("Best Epoch:", best_epoch)
    print("Improvement (%):", improvement)
    print("Joint Selected:", best_epoch > 0)
    print("Output:", out)


if __name__ == "__main__":
    main()
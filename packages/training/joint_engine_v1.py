"""
TSD · MWM 1.0 Joint Training Engine.

功能：
1. O / D / P 分组学习率。
2. 联合损失反向传播。
3. 梯度监控与裁剪。
4. 验证集临床预测评价。
"""

from __future__ import annotations

import math

import torch

from scripts.train_observation import move_batch

from scripts.train_dynamics import (
    evaluate_clinical_loss,
)


def build_joint_optimizer(
    model,
    encoder_lr=1e-5,
    dynamics_lr=3e-5,
    decoder_lr=1e-4,
    weight_decay=1e-4,
):
    """
    为三个模块设置独立学习率。

    Encoder 学习率最低：
        尽量保持已有状态表达能力。

    Dynamics 学习率适中：
        微调疾病演化规律。

    Decoder 学习率最高：
        优化未来临床指标预测。
    """

    modules = model.parameter_groups()

    learning_rates = {
        "observation": encoder_lr,
        "dynamics": dynamics_lr,
        "prediction": decoder_lr,
    }

    groups = []
    seen = set()

    for name, module in modules.items():

        lr = learning_rates[name]

        if not math.isfinite(lr) or lr <= 0:
            raise ValueError(f"Invalid LR: {name}")

        params = [
            p for p in module.parameters()
            if p.requires_grad
        ]

        if not params:
            raise RuntimeError(
                f"No trainable parameters: {name}"
            )

        for p in params:

            if id(p) in seen:
                raise RuntimeError(
                    f"Duplicate parameter: {name}"
                )

            seen.add(id(p))

        groups.append({
            "name": name,
            "params": params,
            "lr": lr,
        })

    expected = {
        id(p) for p in model.parameters()
        if p.requires_grad
    }

    if seen != expected:
        raise RuntimeError(
            "Optimizer parameter coverage mismatch"
        )

    return torch.optim.AdamW(
        groups,
        weight_decay=weight_decay,
    )


def gradient_norm(module):
    """
    计算单个模块的 L2 梯度范数。

    用于监控 O / D / P 是否真正参与训练。
    """

    total = 0.0
    count = 0

    for parameter in module.parameters():

        if parameter.grad is None:
            continue

        value = (
            parameter.grad
            .detach()
            .float()
            .square()
            .sum()
            .item()
        )

        total += value
        count += 1

    if count == 0:
        raise RuntimeError(
            "Module received no gradients"
        )

    result = math.sqrt(total)

    if not math.isfinite(result):
        raise RuntimeError(
            "Non-finite gradient"
        )

    return result


def train_joint_epoch(
    model,
    loader,
    optimizer,
    device,
    gradient_clip=1.0,
):
    """
    完成一个 Epoch 的联合训练。
    """

    model.train()

    totals = {
        "loss": 0.0,
        "loss_obs": 0.0,
        "loss_dyn": 0.0,
        "loss_pred": 0.0,
        "grad_obs": 0.0,
        "grad_dyn": 0.0,
        "grad_pred": 0.0,
    }

    modules = model.parameter_groups()

    batches = 0

    for batch in loader:

        batch = move_batch(
            batch,
            device,
        )

        optimizer.zero_grad(
            set_to_none=True
        )

        # O → D → P
        output = model(batch)

        loss = output["loss"]

        if not torch.isfinite(loss):
            raise RuntimeError(
                "Joint training loss is not finite"
            )

        if not output[
            "clinical_stats"
        ]["effective_horizons"]:
            raise RuntimeError(
                "No observed clinical targets"
            )

        # 三个模块共同反向传播。
        loss.backward()

        # 记录裁剪前的梯度。
        grad_obs = gradient_norm(
            modules["observation"]
        )

        grad_dyn = gradient_norm(
            modules["dynamics"]
        )

        grad_pred = gradient_norm(
            modules["prediction"]
        )

        # 防止梯度爆炸。
        torch.nn.utils.clip_grad_norm_(
            model.parameters(),
            max_norm=gradient_clip,
            error_if_nonfinite=True,
        )

        optimizer.step()

        for key in (
            "loss",
            "loss_obs",
            "loss_dyn",
            "loss_pred",
        ):
            totals[key] += (
                output[key].detach().item()
            )

        totals["grad_obs"] += grad_obs
        totals["grad_dyn"] += grad_dyn
        totals["grad_pred"] += grad_pred

        batches += 1

    if batches == 0:
        raise RuntimeError(
            "Empty training loader"
        )

    return {
        key: value / batches
        for key, value in totals.items()
    }


@torch.no_grad()
def validate_joint(
    model,
    loader,
    device,
):
    """
    使用多步临床预测误差选择最优模型。

    不使用随机人工遮蔽。
    不更新任何参数。
    """

    model.eval()

    result = evaluate_clinical_loss(
        model,
        loader,
        device,
        clinical_horizon=model.rollout_steps,
        clinical_decay=model.clinical_decay,
        clinical_loss_type="mse",
    )

    if not result["effective_horizons"]:
        raise RuntimeError(
            "No clinical validation targets"
        )

    loss = float(result["total_loss"])

    if not math.isfinite(loss):
        raise RuntimeError(
            "Invalid validation loss"
        )

    return result
"""
TSD · MWM 1.0
Joint World Model

基于现有 MWM-D 完整模型进行端到端联合训练。

O: Observation Encoder
D: Disease Dynamics
P: Clinical Decoder

保持原有网络结构和 checkpoint 格式不变。
"""

from __future__ import annotations

import math

import torch
from torch import nn

from packages.world_model.dynamics_model import (
    DynamicsModel,
)

from packages.world_model.checkpoint_io import (
    load_mwm_d_best,
)

from packages.training.clinical_loss import (
    clinical_prediction_loss_details,
)


class JointWorldModelV1(DynamicsModel):

    def __init__(
        self,
        observation,
        hidden_dim=128,
        rollout_steps=3,
        dynamics_config=None,
        lambda_obs=0.2,
        lambda_dyn=0.5,
        lambda_pred=1.0,
        mask_ratio=0.2,
        clinical_decay=0.5,
    ):

        super().__init__(
            observation=observation,
            hidden_dim=hidden_dim,
            rollout_steps=rollout_steps,
            dynamics_config=dynamics_config,
        )

        weights = (
            lambda_obs,
            lambda_dyn,
            lambda_pred,
        )

        if not all(
            math.isfinite(v) and v > 0
            for v in weights
        ):
            raise ValueError(
                "联合损失权重必须为有限正数"
            )

        if not 0 < mask_ratio < 1:
            raise ValueError("Invalid mask_ratio")

        if not 0 <= clinical_decay <= 1:
            raise ValueError("Invalid clinical_decay")

        self.lambda_obs = lambda_obs
        self.lambda_dyn = lambda_dyn
        self.lambda_pred = lambda_pred

        self.mask_ratio = mask_ratio
        self.clinical_decay = clinical_decay

        # 解除 DynamicsModel 默认的冻结机制。
        self.requires_grad_(True)

    @classmethod
    def from_checkpoint(
        cls,
        checkpoint_path,
        **kwargs,
    ):
        """
        从已经训练完成的 MWM-D best.pt 初始化。

        不再依赖旧版 MWM-P。
        """

        pretrained, checkpoint = load_mwm_d_best(
            checkpoint_path
        )

        config = checkpoint["config"]

        model = cls(
            observation=pretrained.observation,
            hidden_dim=config["hidden_dim"],
            rollout_steps=config["rollout_steps"],
            dynamics_config=config.get("algorithm"),
            **kwargs,
        )

        # 完整继承 O、D、P 的预训练参数。
        model.load_state_dict(
            checkpoint["model_state"],
            strict=True,
        )

        model.requires_grad_(True)

        return model, checkpoint

    def train(self, mode=True):
        """
        绕过 DynamicsModel.train() 中
        强制 Observation.eval() 的行为。
        """

        nn.Module.train(self, mode)

        return self

    def encode_states(self, batch):
        """
        建立可微分的患者状态编码路径。

        不使用 no_grad。
        不使用 detach。
        不使用旧的 latent cache。
        """

        aligned = self.align_history(batch)

        return self.observation.encode(
            aligned
        )

    def parameter_groups(self):
        """
        将 O、D、P 参数严格拆分。

        Decoder 属于 ObservationModel，
        因此不能将整个 ObservationModel
        与 Decoder 重复加入优化器。
        """

        return {
            "observation": self.observation.encoder,
            "dynamics": self.dynamics,
            "prediction": self.observation.reconstructor,
        }

    def forward(
        self,
        batch,
        generator=None,
    ):

        # ==========================================
        # 1. Observation Loss
        # ==========================================

        aligned = self.align_history(batch)

        observation_output = self.observation(
            aligned,
            mask_ratio=self.mask_ratio,
            generator=generator,
        )

        loss_obs = observation_output["loss"]

        # ==========================================
        # 2. 编码真实可用的历史观测
        # ==========================================

        states = self.encode_states(batch)

        # ==========================================
        # 3. Dynamics Loss
        # ==========================================

        loss_dyn = states.new_zeros(())

        weight_sum = 0.0

        max_steps = min(
            self.rollout_steps,
            states.shape[1] - 1,
        )

        for horizon in range(1, max_steps + 1):

            output = self.predict_windows(
                batch,
                states,
                horizon,
            )

            valid = output["valid"]

            if not valid.any():
                continue

            predicted = output["prediction"][valid]

            # 未来真实状态仅作为监督目标。
            # 阻断目标分支的梯度传播。
            target = output["target"][valid].detach()

            step_loss = (
                predicted - target
            ).square().mean()

            weight = self.clinical_decay ** (
                horizon - 1
            )

            loss_dyn = (
                loss_dyn + weight * step_loss
            )

            weight_sum += weight

        if weight_sum <= 0:
            raise RuntimeError(
                "没有有效状态转移"
            )

        loss_dyn = loss_dyn / weight_sum

        # ==========================================
        # 4. Clinical Prediction Loss
        # ==========================================

        clinical = clinical_prediction_loss_details(
            self,
            batch,
            states,
            horizon=self.rollout_steps,
            decay=self.clinical_decay,
            loss_type="mse",
        )

        loss_pred = clinical["total_loss"]

        # ==========================================
        # 5. Joint Loss
        # ==========================================

        loss = (
            self.lambda_obs * loss_obs
            + self.lambda_dyn * loss_dyn
            + self.lambda_pred * loss_pred
        )

        return {
            "loss": loss,
            "loss_obs": loss_obs,
            "loss_dyn": loss_dyn,
            "loss_pred": loss_pred,
            "states": states,
            "clinical_stats": clinical,
        }
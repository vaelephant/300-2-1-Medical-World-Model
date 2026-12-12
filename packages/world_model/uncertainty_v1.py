"""V1 point-model adapter for the existing uncertainty head."""
from __future__ import annotations

import torch
from torch import nn
from packages.world_model.checkpoint_io import load_mwm_d_best, attach_temporal_normalizer
from packages.world_model.uncertainty_model import UncertaintyModel


class V1WorldModelAdapter(nn.Module):
    def __init__(self, model):
        super().__init__()
        self.dynamics = model
        self.latent_dim = model.latent_dim
        self.requires_grad_(False)
        self.eval()

    def train(self, mode=True):
        nn.Module.train(self, False)
        return self

    @torch.no_grad()
    def predict_windows(self, batch, states, horizon):
        output = self.dynamics.predict_windows(batch, states, horizon)
        latent = output["prediction"]
        mean = self.dynamics.observation.reconstructor(latent)
        valid = output["valid"]
        return {
            "prediction": mean,
            "latent": latent,
            "target": batch["features"][:, horizon:],
            "observed": valid.unsqueeze(-1) & ~batch["missing"][:, horizon:].bool(),
            "valid": valid,
        }

    @torch.no_grad()
    def forecast(self, history, actions, delta_t):
        self.eval()
        states = self.dynamics.encode_states(history)
        pad = history["pad_mask"].bool()
        if not pad.any(dim=1).all():
            raise ValueError("Empty patient history")
        positions = torch.arange(states.shape[1], device=states.device).expand(states.shape[0], -1)
        last_index = positions.masked_fill(~pad, -1).max(dim=1).values
        initial = states[torch.arange(states.shape[0], device=states.device), last_index]
        latent = self.dynamics.rollout(initial, actions, delta_t)
        return {"features": self.dynamics.observation.reconstructor(latent),
                "latent": latent, "initial_latent": initial}


class UncertaintyModelV1(UncertaintyModel):
    @classmethod
    def from_checkpoint(cls, checkpoint_path, **kwargs):
        model, checkpoint = load_mwm_d_best(checkpoint_path)
        if checkpoint["config"].get("treatment_alignment") != "previous_visit":
            raise ValueError("Treatment alignment mismatch")
        return cls(world_model=V1WorldModelAdapter(model), **kwargs)


def load_uncertainty_v1_best(checkpoint_path):
    from packages.data.dataset import FEATURE_DIM, TREATMENT_DIM
    from packages.world_model.observation import ObservationModel
    from packages.world_model.dynamics_model import DynamicsModel

    checkpoint = torch.load(checkpoint_path, map_location="cpu", weights_only=True)
    config = checkpoint["config"]
    if config.get("model") != "MWM-U" or config.get("world_model_type") != "mwm_v1":
        raise ValueError("Expected V1 uncertainty checkpoint")
    source = config["world_model_config"]
    observation = ObservationModel(
        feature_dim=FEATURE_DIM, treatment_dim=TREATMENT_DIM,
        hidden_dim=source["observation_hidden_dim"], latent_dim=source["latent_dim"],
        encoder_config=source.get("encoder_config"), decoder_config=source.get("decoder_config"),
    )
    attach_temporal_normalizer(observation, checkpoint, config=source)
    dynamics = DynamicsModel(observation=observation, hidden_dim=source["hidden_dim"],
                             rollout_steps=source["rollout_steps"], dynamics_config=source.get("algorithm"))
    model = UncertaintyModelV1(world_model=V1WorldModelAdapter(dynamics),
                               hidden_dim=config["variance_hidden_dim"],
                               max_horizon=config["max_horizon"], min_variance=config["min_variance"])
    model.load_state_dict(checkpoint["model_state"], strict=True)
    return model.eval(), checkpoint

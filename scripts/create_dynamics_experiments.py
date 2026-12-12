"""
MWM-DX 01
Disease Dynamics Validation Experiment

疾病动力学对照实验配置生成器。

目的：
    1. 复用 MWM V1.0 Candidate 的基础配置。
    2. 保持数据、Encoder、Decoder、Loss 一致。
    3. 只改变动力学算法。
    4. 复用同一个已训练的 Observation 模型。
    5. 不覆盖原始配置和已有实验。

运行：
    python scripts/create_dynamics_experiments.py
"""

from __future__ import annotations

import json
from copy import deepcopy
from pathlib import Path


# ============================================================
# 1. 项目路径
# ============================================================

PROJECT_ROOT = Path(__file__).resolve().parents[1]

BASE_CONFIG = (
    PROJECT_ROOT
    / "configs/v1.0/mwm-v1-candidate-01.json"
)

OUTPUT_DIR = PROJECT_ROOT / "configs/experiments/dx01"


# ============================================================
# 2. 动力学实验定义
# ============================================================

EXPERIMENTS = [
    {
        "name": "dx01-residual",
        "description": "Discrete Residual Dynamics",
        "algorithm": {
            "type": "residual",
        },
    },
    {
        "name": "dx02-time-gated",
        "description": "Time-gated Residual Dynamics",
        "algorithm": {
            "type": "time_gated_residual",
            "gate": "linear",
            "tau_days": 30.0,
        },
    },
    {
        "name": "dx03-neural-ode",
        "description": "Continuous Neural ODE Dynamics",
        "algorithm": {
            "type": "neural_ode",
            "step_days": 30.0,
        },
    },
]


# ============================================================
# 3. 读取基础配置
# ============================================================

def load_base_config() -> dict:
    """读取当前正式 Candidate 配置。"""

    if not BASE_CONFIG.is_file():
        raise FileNotFoundError(BASE_CONFIG)

    return json.loads(
        BASE_CONFIG.read_text(encoding="utf-8")
    )


# ============================================================
# 4. 生成单个实验配置
# ============================================================

def build_experiment_config(
    base: dict,
    experiment: dict,
) -> dict:
    """
    基于 Candidate 生成一个动力学实验。

    deepcopy 非常重要：
    防止修改嵌套字典时污染原始配置。
    """

    config = deepcopy(base)

    source_name = base["experiment"]["name"]

    output_root = base["runtime"]["output_root"]

    # 每个实验使用独立名称和输出目录。
    config["experiment"]["name"] = experiment["name"]

    # 唯一需要改变的模型算法。
    config["model"]["dynamics"] = deepcopy(
        experiment["algorithm"]
    )

    # 复用同一个已训练的 Observation 模型。
    # 注意：这里传入的是目录，而不是 best.pt 文件。
    config["dynamics"]["observation_checkpoint"] = (
        Path(output_root)
        / "experiments"
        / source_name
        / "observation"
    ).as_posix()

    return config


# ============================================================
# 5. 保存实验配置
# ============================================================

def save_config(config: dict) -> Path:
    """保存配置，不允许覆盖不同内容的已有文件。"""

    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)

    name = config["experiment"]["name"]

    path = OUTPUT_DIR / f"{name}.json"

    if path.exists():
        existing = json.loads(
            path.read_text(encoding="utf-8")
        )

        if existing != config:
            raise FileExistsError(
                f"Existing config differs: {path}"
            )

        return path

    with path.open("x", encoding="utf-8") as file:
        json.dump(
            config,
            file,
            ensure_ascii=False,
            indent=2,
        )
        file.write("\n")

    return path


# ============================================================
# 6. 程序入口
# ============================================================

def main() -> None:

    base = load_base_config()

    print("=" * 64)
    print("MWM-DX 01")
    print("Disease Dynamics Validation Experiment")
    print("=" * 64)

    for experiment in EXPERIMENTS:

        config = build_experiment_config(
            base,
            experiment,
        )

        path = save_config(config)

        print()
        print("Experiment:", experiment["name"])
        print("Algorithm:", experiment["description"])
        print("Config:", path.relative_to(PROJECT_ROOT))
        print(
            "Observation:",
            config["dynamics"]["observation_checkpoint"],
        )

    print()
    print("All experiment configurations generated.")
    print("=" * 64)


if __name__ == "__main__":
    main()
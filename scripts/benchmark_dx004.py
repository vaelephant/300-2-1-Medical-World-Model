
"""
DX-004: Unified Dynamics Benchmark
三个动力学模型统一评估

评估对象：
    DX-01: Residual Dynamics
    DX-02: Time-gated Residual
    DX-03: Neural ODE

设计原则：
    1. 不重新训练模型
    2. 不修改已有权重
    3. 复用 benchmark_dynamics.py
    4. 严格校验评估协议
    5. 输出 JSON 和 CSV
    6. 默认使用验证集进行模型选择

运行方式：
    PYTHONPATH=. python scripts/benchmark_dx004.py
"""

import argparse
import csv
import json
import math
import os
import subprocess
import sys
import time

from pathlib import Path


# ============================================================
# 01. 项目路径与实验定义
# ============================================================

ROOT = Path(__file__).resolve().parents[1]

EXPERIMENTS = [
    {
        "id": "dx01-residual",
        "name": "Residual",
    },
    {
        "id": "dx02-time-gated",
        "name": "Time-gated Residual",
    },
    {
        "id": "dx03-neural-ode",
        "name": "Neural ODE",
    },
]

HORIZONS = (1, 2, 3, 4, 5)
TIME_DAYS = (30, 90, 180)


# ============================================================
# 02. 工具函数
# ============================================================

def read_json(path):
    """读取 JSON 文件。"""
    with path.open("r", encoding="utf-8") as f:
        return json.load(f)


def write_json(path, data):
    """保存 JSON，禁止覆盖已有结果。"""
    with path.open("x", encoding="utf-8") as f:
        json.dump(
            data,
            f,
            indent=2,
            ensure_ascii=False,
            allow_nan=False,
        )
        f.write("\n")


def resolve_path(path):
    """将相对路径转换为项目绝对路径。"""
    path = Path(path)

    if not path.is_absolute():
        path = ROOT / path

    return path.resolve()


def fmt(value):
    """终端数值格式化。"""
    if value is None:
        return "N/A"

    return f"{value:.6f}"


# ============================================================
# 03. 训练产物检查
# ============================================================

def preflight(experiments_root, data_path, output_dir):
    """
    在开始评估前检查所有文件。

    避免评估到一半才发现某个模型尚未训练。
    """

    if not data_path.is_file():
        raise FileNotFoundError(
            f"Dataset not found: {data_path}"
        )

    if output_dir.exists():
        raise FileExistsError(
            f"Output already exists: {output_dir}\n"
            "Please specify a new --out directory."
        )

    required_files = [
        "best.pt",
        "splits.json",
    ]

    for experiment in EXPERIMENTS:

        run_dir = (
            experiments_root
            / experiment["id"]
            / "dynamics"
        )

        for filename in required_files:

            path = run_dir / filename

            if not path.is_file():
                raise FileNotFoundError(
                    f"Missing checkpoint artifact: {path}"
                )

        print(f"[PASS] {experiment['name']}")

    print("[PASS] Dataset")
    print("[PASS] Output directory")


# ============================================================
# 04. 调用现有 Benchmark 引擎
# ============================================================

def evaluate_experiment(
    experiment,
    experiments_root,
    data_path,
    output_dir,
    split,
    device,
):
    """
    使用独立子进程调用已有的 benchmark_dynamics.py。

    每个模型评估结束后，子进程退出，
    释放 CPU / MPS 内存。

    不重复实现模型加载和指标计算逻辑。
    """

    run_dir = (
        experiments_root
        / experiment["id"]
        / "dynamics"
    )

    report_path = (
        output_dir
        / f"{experiment['id']}.json"
    )

    command = [
        sys.executable,
        str(ROOT / "scripts" / "benchmark_dynamics.py"),
        "--run",
        str(run_dir),
        "--run-id",
        experiment["id"],
        "--data",
        str(data_path),
        "--out",
        str(report_path),
        "--split",
        split,
        "--device",
        device,
    ]

    env = os.environ.copy()

    # 确保子进程可以导入 packages 和 scripts。
    env["PYTHONPATH"] = os.pathsep.join(
        filter(
            None,
            [str(ROOT), env.get("PYTHONPATH")],
        )
    )

    print("\n" + "=" * 72)
    print(f"Evaluating: {experiment['name']}")
    print("=" * 72, flush=True)

    started = time.perf_counter()

    subprocess.run(
        command,
        cwd=ROOT,
        env=env,
        check=True,
    )

    elapsed = time.perf_counter() - started

    report = read_json(report_path)

    return {
        "id": experiment["id"],
        "name": experiment["name"],
        "evaluation_seconds": elapsed,
        "report_file": report_path.name,
        "report": report,
    }


# ============================================================
# 05. 评估协议一致性检查
# ============================================================

def validate_protocol(results):
    """
    确保三个模型可以进行公平比较。

    现有 benchmark_dynamics.py 已生成 protocol_id，
    其中包含数据集、患者划分、Observation 权重、
    标准化参数、预测步长和指标版本等信息。

    protocol_id 不包含 Dynamics 权重，
    因此三个不同动力学模型应该共享同一个协议。
    """

    reference = results[0]["report"]["provenance"]

    fields = [
        "protocol_id",
        "dataset_sha256",
        "observation_sha256",
        "splits_sha256",
        "normalizer_sha256",
        "split",
        "max_horizon",
        "feature_keys",
        "treatment_alignment",
        "metric_version",
        "temporal_days",
        "temporal_substeps",
    ]

    for result in results:

        report = result["report"]
        provenance = report["provenance"]

        # 不接受无法确认训练数据内容的旧权重。
        if report.get("dataset_content_verified") is not True:
            raise ValueError(
                f"Dataset not verified: {result['id']}"
            )

        for field in fields:

            if field not in provenance:
                raise ValueError(
                    f"Missing provenance field: {field}"
                )

            if provenance[field] != reference[field]:
                raise ValueError(
                    f"Protocol mismatch: "
                    f"{result['id']} / {field}"
                )

        if provenance["treatment_alignment"] != "previous_visit":
            raise ValueError(
                f"Unexpected treatment alignment: "
                f"{result['id']}"
            )

    print("\n[PASS] Shared evaluation protocol")

    return reference["protocol_id"]


# ============================================================
# 06. 指标提取
# ============================================================

def extract_metrics(result):
    """
    将现有 Benchmark 的嵌套 JSON 转换为统一指标。

    注意：
    原始报告顶层 mse 是 Step 1 MSE，
    不是 Step 1-5 的综合 MSE。

    综合 MSE 需要按有效预测窗口数量加权。
    """

    report = result["report"]
    metrics = report["metrics"]

    rollout = {
        item["horizon"]: item
        for item in metrics["rollout"]
    }

    if set(rollout) != set(HORIZONS):
        raise ValueError(
            f"Incomplete horizons: {result['id']}"
        )

    total_count = sum(
        rollout[h]["count"]
        for h in HORIZONS
    )

    if total_count <= 0:
        raise ValueError("No valid prediction windows")

    # 综合隐状态 MSE
    overall_mse = sum(
        rollout[h]["mse"] * rollout[h]["count"]
        for h in HORIZONS
    ) / total_count

    # 综合隐状态不变基线 MSE
    baseline_mse = sum(
        rollout[h]["baseline_mse"]
        * rollout[h]["count"]
        for h in HORIZONS
    ) / total_count

    improvement = (
        (1 - overall_mse / baseline_mse) * 100
        if baseline_mse > 0
        else None
    )

    # --------------------------------------------------------
    # 临床指标误差
    #
    # 不直接平均 AFP、ALT、ALB 等原始单位误差。
    # 使用标准化空间的 RMSE²，
    # 按实际有效观测数量计算综合 MSE。
    # --------------------------------------------------------

    clinical_squared_error = 0.0
    clinical_count = 0

    per_horizon_feature = metrics[
        "per_horizon_feature"
    ]

    clinical_counts = {}

    for h in HORIZONS:

        features = per_horizon_feature[str(h)]
        clinical_counts[str(h)] = {}

        for key, values in features.items():

            count = values["count"]
            rmse = values["normalized_rmse"]

            clinical_counts[str(h)][key] = count

            if count > 0:

                if rmse is None:
                    raise ValueError(
                        f"Missing clinical RMSE: {key}"
                    )

                clinical_squared_error += (
                    rmse ** 2 * count
                )

                clinical_count += count

    if clinical_count <= 0:
        raise ValueError("No observed clinical targets")

    clinical_mse = (
        clinical_squared_error / clinical_count
    )

    # --------------------------------------------------------
    # 时间一致性
    # --------------------------------------------------------

    consistency = metrics["time_consistency"]

    temporal = {
        item["days"]: item["mse"]
        for item in consistency["scenarios"]
    }

    if set(temporal) != set(TIME_DAYS):
        raise ValueError(
            f"Incomplete time scenarios: {result['id']}"
        )

    # --------------------------------------------------------
    # 汇总
    # --------------------------------------------------------

    row = {
        "model_id": result["id"],
        "model_name": result["name"],
        "best_epoch": report["best_epoch"],

        "overall_latent_mse": overall_mse,
        "overall_latent_rmse": math.sqrt(overall_mse),

        "clinical_mse": clinical_mse,
        "clinical_rmse": math.sqrt(clinical_mse),

        "baseline_latent_mse": baseline_mse,
        "improvement_pct": improvement,

        "prediction_windows": total_count,
        "clinical_observations": clinical_count,

        "zero_time_mse": consistency["zero_time_mse"],

        "time_consistency_30d": temporal[30],
        "time_consistency_90d": temporal[90],
        "time_consistency_180d": temporal[180],

        "evaluation_seconds": result[
            "evaluation_seconds"
        ],
    }

    for h in HORIZONS:

        row[f"step_{h}_mse"] = rollout[h]["mse"]
        row[f"step_{h}_count"] = rollout[h]["count"]

    # 保存各指标样本数量，用于跨模型校验。
    sample_signature = {
        "rollout_counts": {
            str(h): rollout[h]["count"]
            for h in HORIZONS
        },
        "clinical_counts": clinical_counts,
        "time_origins": consistency["origins"],
    }

    return row, sample_signature


# ============================================================
# 07. 检查评估样本数量
# ============================================================

def validate_samples(signatures, rows):
    """
    即使患者划分相同，也需要确认各模型实际参与
    指标计算的预测窗口和临床观测数量一致。
    """

    reference = signatures[0]

    for signature in signatures[1:]:

        if signature != reference:
            raise ValueError(
                "Evaluation sample counts differ"
            )

    # 同一个冻结 Observation 模型，
    # 隐状态不变基线应当一致。
    baseline = rows[0]["baseline_latent_mse"]

    for row in rows[1:]:

        if not math.isclose(
            baseline,
            row["baseline_latent_mse"],
            rel_tol=1e-6,
            abs_tol=1e-8,
        ):
            raise ValueError(
                "Latent persistence baseline differs"
            )

    print("[PASS] Evaluation sample counts")
    print("[PASS] Shared latent persistence baseline")


# ============================================================
# 08. 生成指标排名
# ============================================================

def build_rankings(rows):
    """
    分指标排名。

    不人为设定一个综合评分，
    避免主观权重影响模型选择。
    """

    ranking_metrics = [
        "overall_latent_mse",
        "clinical_mse",
        "zero_time_mse",
        "time_consistency_30d",
        "time_consistency_90d",
        "time_consistency_180d",
        "evaluation_seconds",
    ]

    rankings = {}

    for metric in ranking_metrics:

        ordered = sorted(
            rows,
            key=lambda row: row[metric],
        )

        rankings[metric] = []

        previous_value = None
        rank = 0

        for index, row in enumerate(ordered, start=1):

            value = row[metric]

            if previous_value is None or value != previous_value:
                rank = index

            rankings[metric].append({
                "rank": rank,
                "model_id": row["model_id"],
                "model_name": row["model_name"],
                "value": value,
            })

            previous_value = value

    return rankings


# ============================================================
# 09. 终端可视化
# ============================================================

def print_summary(rows):
    """输出统一的模型对比表格。"""

    print("\n" + "=" * 90)
    print("DX-004 | DYNAMICS BENCHMARK")
    print("=" * 90)

    print(
        f"{'Metric':<30}"
        + "".join(
            f"{row['model_id']:>20}"
            for row in rows
        )
    )

    print("-" * 90)

    display_metrics = [
        ("Step 1 MSE", "step_1_mse"),
        ("Step 2 MSE", "step_2_mse"),
        ("Step 3 MSE", "step_3_mse"),
        ("Step 4 MSE", "step_4_mse"),
        ("Step 5 MSE", "step_5_mse"),
        ("Overall Latent MSE", "overall_latent_mse"),
        ("Clinical MSE", "clinical_mse"),
        ("Baseline MSE", "baseline_latent_mse"),
        ("Improvement (%)", "improvement_pct"),
        ("Zero Time MSE", "zero_time_mse"),
        ("Time Consistency 30d", "time_consistency_30d"),
        ("Time Consistency 90d", "time_consistency_90d"),
        ("Time Consistency 180d", "time_consistency_180d"),
        ("Evaluation Time (s)", "evaluation_seconds"),
    ]

    for label, key in display_metrics:

        print(
            f"{label:<30}"
            + "".join(
                f"{fmt(row[key]):>20}"
                for row in rows
            )
        )

    print("=" * 90)

    best = min(
        rows,
        key=lambda row: row["clinical_mse"],
    )

    print(
        "\nLowest Clinical MSE:",
        best["model_name"],
        fmt(best["clinical_mse"]),
    )


# ============================================================
# 10. 保存 CSV
# ============================================================

def save_csv(path, rows):

    with path.open(
        "x",
        encoding="utf-8-sig",
        newline="",
    ) as f:

        writer = csv.DictWriter(
            f,
            fieldnames=list(rows[0].keys()),
        )

        writer.writeheader()
        writer.writerows(rows)


# ============================================================
# 11. 主程序
# ============================================================

def main():

    parser = argparse.ArgumentParser(
        description="DX-004 Unified Dynamics Benchmark"
    )

    parser.add_argument(
        "--data",
        default="artifacts/datasets/msp-v-10000.pt",
    )

    parser.add_argument(
        "--experiments-root",
        default="artifacts/experiments",
    )

    parser.add_argument(
        "--out",
        default=None,
    )

    parser.add_argument(
        "--split",
        choices=["val", "test"],
        default="val",
    )

    parser.add_argument(
        "--device",
        choices=["auto", "cpu", "mps", "cuda"],
        default="auto",
    )

    args = parser.parse_args()

    data_path = resolve_path(args.data)

    experiments_root = resolve_path(
        args.experiments_root
    )

    output_dir = resolve_path(
        args.out
        or f"artifacts/benchmarks/dx004-{args.split}"
    )

    print("=" * 72)
    print("MWM | DX-004 Unified Dynamics Benchmark")
    print("=" * 72)
    print("Dataset:", data_path)
    print("Split:", args.split)
    print("Device:", args.device)
    print("Output:", output_dir)
    print()

    # 1. 检查所有模型是否已经训练完成。
    preflight(
        experiments_root,
        data_path,
        output_dir,
    )

    output_dir.mkdir(
        parents=True,
        exist_ok=False,
    )

    # 2. 依次评估三个动力学模型。
    results = []

    for experiment in EXPERIMENTS:

        result = evaluate_experiment(
            experiment=experiment,
            experiments_root=experiments_root,
            data_path=data_path,
            output_dir=output_dir,
            split=args.split,
            device=args.device,
        )

        results.append(result)

    # 3. 验证评估协议。
    protocol_id = validate_protocol(results)

    # 4. 提取统一指标。
    rows = []
    signatures = []

    for result in results:

        row, signature = extract_metrics(result)

        rows.append(row)
        signatures.append(signature)

    # 5. 验证实际评估样本。
    validate_samples(signatures, rows)

    # 6. 生成排名。
    rankings = build_rankings(rows)

    # 7. 输出统一报告。
    summary = {
        "benchmark": "DX-004",
        "schema_version": "1.0",
        "research_only": True,
        "split": args.split,
        "requested_device": args.device,
        "protocol_id": protocol_id,
        "protocol_verified": True,
        "sample_counts_verified": True,
        "max_horizon": 5,

        "aggregation": {
            "latent_mse": "window_weighted",
            "clinical_mse": "observed_value_weighted",
            "baseline": "latent_persistence",
            "improvement_unit": "percent",
        },

        "models": rows,
        "rankings": rankings,

        "reports": {
            result["id"]: result["report_file"]
            for result in results
        },

        "warning": (
            "Research evaluation only. "
            "Synthetic data results do not establish "
            "clinical validity or causal treatment effects."
        ),
    }

    write_json(
        output_dir / "summary.json",
        summary,
    )

    save_csv(
        output_dir / "summary.csv",
        rows,
    )

    print_summary(rows)

    print("\n[PASS] DX-004 completed")
    print("JSON:", output_dir / "summary.json")
    print("CSV: ", output_dir / "summary.csv")


if __name__ == "__main__":
    main()

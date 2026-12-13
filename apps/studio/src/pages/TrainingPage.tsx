import ReleaseMonitor from "../components/ReleaseMonitor"
import PipelineMonitor from "../components/PipelineMonitor"
import { useState } from "react"
import { useQuery } from "@tanstack/react-query"
import { FileBox, RefreshCw } from "lucide-react"

import {
  fetchRuns,
  fetchRun,
  fetchHistory,
} from "../lib/api"

import UncertaintyTrainingMonitor from "../components/UncertaintyTrainingMonitor"
import UncertaintyEvaluation from "../components/UncertaintyEvaluation"
import CalibrationEvaluation from "../components/CalibrationEvaluation"
import MetricCard from "../components/MetricCard"
import ModelComparison from "../components/ModelComparison"
import LossChart from "../components/LossChart"
import JointTrainingMonitor from "../components/JointTrainingMonitor"
import FeatureEvaluation from "../components/FeatureEvaluation"
import DynamicsEvaluation from "../components/DynamicsEvaluation"
import type { Evaluation } from "../types/trading"

const tabs = [
  "Training Curve",
  "Feature Metrics",
  "Configuration",
  "Artifacts",
] as const

function fmtPct(value: number | null | undefined) {
  return value == null ? "—" : (value * 100).toFixed(2) + "%"
}

function fmt(value: number | null | undefined) {
  return value == null
    ? "—"
    : value.toFixed(4)
}

function fmtRunTime(ts?: number) {
  if (!ts) return ""
  const d = new Date(ts * 1000)
  const pad = (n: number) => String(n).padStart(2, "0")
  return `${d.getFullYear()}/${pad(d.getMonth() + 1)}/${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`
}

function runOptionLabel(run: {
  id: string
  modified_at?: number
}) {
  const when = fmtRunTime(run.modified_at)
  return when ? `${run.id} · ${when}` : run.id
}

function EvaluationPanels({
  evaluation,
}: {
  evaluation: Evaluation
}) {
  if (evaluation.model === "MWM-U") return <UncertaintyEvaluation evaluation={evaluation} />
  return (
    <div className="space-y-5">
      {evaluation.test.rollout && (
        <DynamicsEvaluation
          rollout={evaluation.test.rollout}
          model={evaluation.model}
        />
      )}

      <FeatureEvaluation
        evaluation={evaluation}
      />
    </div>
  )
}

export default function TrainingPage({
  evaluationOnly = false,
}: {
  evaluationOnly?: boolean
}) {

  const [trainingView, setTrainingView] = useState("Training")
  const [selected, setSelected] = useState("")
  const [evaluationTab, setEvaluationTab] = useState<"Models" | "Calibration">("Models")
  const [tab, setTab] =
    useState<(typeof tabs)[number]>("Training Curve")

  const runsQuery = useQuery({
    queryKey: ["training-runs"],
    queryFn: fetchRuns,
    refetchInterval: 3000,
  })

  const runs = [...(runsQuery.data ?? [])]
    .filter(r => r.model !== "MWM-C")
    .sort(
      (a, b) =>
        (b.modified_at ?? 0) - (a.modified_at ?? 0) ||
        b.id.localeCompare(a.id),
    )

  // 默认选中最近更新的实验；用户手动选择后保持不变。
  const runId = selected || runs[0]?.id || ""

  const detailQuery = useQuery({
    queryKey: ["training-run", runId],
    queryFn: () => fetchRun(runId),
    enabled: !!runId,
    refetchInterval: 3000,
  })

  const historyQuery = useQuery({
    queryKey: ["training-history", runId],
    queryFn: () => fetchHistory(runId),
    enabled: !!runId,
    refetchInterval: 3000,
  })

  const detail = detailQuery.data
  const evaluation = detail?.evaluation
  const history = historyQuery.data ?? []
  const overall = evaluation?.test?.overall
  const latest = history[history.length - 1]
  const live = !evaluation

  const error =
    runsQuery.error ||
    detailQuery.error ||
    historyQuery.error

  return (
    <div className="space-y-5">

      <header className="flex flex-wrap justify-between items-center gap-4">

        <div>
          <h1 className="text-2xl font-semibold tracking-tight">
            {evaluationOnly
              ? "Model Evaluation"
              : "Training Center"}
          </h1>

          <p className="text-xs muted mt-1">
            医疗世界模型 · 训练实验与评估
          </p>
        </div>

        <div className="flex gap-2 items-center">

          <select
            className="control min-w-[22rem] max-w-[36rem]"
            value={runId}
            onChange={event =>
              setSelected(event.target.value)
            }
          >
            {!runs.length && (
              <option value="">
                暂无实验
              </option>
            )}

            {runs.map(run => (
              <option
                key={run.id}
                value={run.id}
              >
                {runOptionLabel(run)}
              </option>
            ))}
          </select>

          <button
            className="control"
            aria-label="Refresh"
            onClick={() => {
              void runsQuery.refetch()
              if (runId) {
                void detailQuery.refetch()
                void historyQuery.refetch()
              }
            }}
          >
            <RefreshCw size={14} />
          </button>

        </div>
      </header>

      {!evaluationOnly && <div className="flex gap-4 border-b" style={{borderColor:"var(--border)"}}>{["Training", "Pipeline", "Releases"].map((name)=><button key={name} className={`text-xs py-3 border-b-2 ${trainingView === name ? "border-red-600 font-medium" : "border-transparent muted"}`} onClick={()=>setTrainingView(name)}>{name}</button>)}</div>}
      {evaluationOnly && <div className="flex gap-5 border-b" style={{ borderColor: "var(--border)" }}>{(["Models", "Calibration"] as const).map(name => <button key={name} onClick={() => setEvaluationTab(name)} className={`text-xs py-3 border-b-2 ${evaluationTab === name ? "border-red-600 font-medium" : "border-transparent muted"}`}>{name}</button>)}</div>}
      {!evaluationOnly && trainingView === "Releases" ? <ReleaseMonitor /> : !evaluationOnly && trainingView === "Pipeline" ? <PipelineMonitor /> : evaluationOnly && evaluationTab === "Calibration" ? <CalibrationEvaluation /> : <>
      {error && (
        <div className="panel p-4 text-sm text-red-500">
          {String(error)}
        </div>
      )}

      {!detail ? (
        <div className="panel p-10 text-center muted text-sm">
          {runsQuery.isPending || detailQuery.isFetching
            ? "正在读取训练数据..."
            : "暂无可用训练实验"}
        </div>
      ) : (
        <>

          <div className="flex flex-wrap items-center gap-3 text-xs">

            <span className="font-medium">
              {detail.model}
            </span>

            <span className="muted">
              {detail.version}
            </span>

            <span className={
              detail.status === "completed"
                ? "text-green-600"
                : "muted"
            }>
              ● {detail.status === "completed"
                ? "Completed"
                : "Incomplete"}
            </span>

            <span className="muted">
              Epoch {detail.epoch} / {detail.max_epochs ?? "—"}
            </span>

            <span className="ml-auto muted">
              Research Only · Auto refresh 3s
            </span>

          </div>

          {detail.model === "MWM-U" ? <div className="grid grid-cols-2 xl:grid-cols-6 gap-3">
            <MetricCard label="Best Epoch" value={detail.best_epoch ?? "—"} />
            <MetricCard label="Validation NLL" value={fmt(evaluation?.best_val_loss ?? detail.val_loss)} />
            <MetricCard label={live ? "Validation NLL (latest)" : "Test NLL"} value={fmt(live ? latest?.val_nll : overall?.nll)} />
            <MetricCard label={live ? "Validation CRPS" : "Test CRPS"} value={fmt(live ? latest?.val_crps : overall?.crps)} />
            <MetricCard label={live ? "Val 90% Window PICP" : "Test 90% Window PICP"} value={fmtPct(live ? latest?.val_picp90 : overall?.intervals?.["90"]?.picp)} />
            <MetricCard label={live ? "Val 90% MPIW" : "Test 90% MPIW"} value={fmt(live ? latest?.val_mpiw90 : overall?.intervals?.["90"]?.mpiw)} />
          </div> : <div className="grid grid-cols-2 xl:grid-cols-6 gap-3">

            <MetricCard
              label="Best Epoch"
              value={detail.best_epoch ?? "—"}
            />

            <MetricCard
              label="Validation Objective"
              value={fmt(evaluation?.best_val_loss)}
            />

            <MetricCard
              label={["MWM-P", "MWM-J"].includes(detail.model) ? "Step 1 MSE" : "Test MSE"}
              value={fmt(evaluation?.test.mse)}
            />

            <MetricCard
              label="Baseline MSE"
              value={fmt(evaluation?.test.baseline_mse)}
            />

            <MetricCard
              label="MSE Reduction"
              value={
                detail.improvement == null
                  ? "—"
                  : `${(detail.improvement * 100).toFixed(2)}%`
              }
              positive={(detail.improvement ?? 0) > 0}
            />

            <MetricCard
              label={
                detail.model === "MWM-D"
                  ? "Cosine Similarity"
                  : ["MWM-P", "MWM-J"].includes(detail.model) ? "Clinical Targets" : "Masked Targets"
              }
              value={
                detail.model === "MWM-D"
                  ? fmt(evaluation?.test.cosine_similarity)
                  : (["MWM-P", "MWM-J"].includes(detail.model) ? evaluation?.test.count : evaluation?.test.masked_count) ?? "—"
              }
            />

          </div>}

          {evaluationOnly ? (

            evaluation
              ? <><EvaluationPanels evaluation={evaluation} /><ModelComparison runs={runs} /></>
              : <div className="panel p-5 muted text-sm">
                  尚未生成最终评估报告
                </div>

          ) : (

            <>

              <div
                className="flex flex-wrap gap-5 border-b"
                style={{ borderColor: "var(--border)" }}
              >
                {tabs.map(name => (
                  <button
                    key={name}
                    onClick={() => setTab(name)}
                    className={`text-xs py-3 border-b-2 ${
                      tab === name
                        ? "border-red-600 font-medium"
                        : "border-transparent muted"
                    }`}
                  >
                    {name}
                  </button>
                ))}
              </div>

              {tab === "Training Curve" && (
                detail.model === "MWM-U" ? <UncertaintyTrainingMonitor history={history} config={detail.config} evaluation={evaluation ?? null} /> : (detail.model === "MWM-J" || detail.config.training_stage === "joint_v1") ? <JointTrainingMonitor history={history} config={detail.config} /> : <LossChart
                  history={history}
                  probabilistic={detail.model === "MWM-U"}
                  bestEpoch={detail.best_epoch}
                  config={detail.config}
                />
              )}

              {tab === "Feature Metrics" && (
                evaluation
                  ? <EvaluationPanels evaluation={evaluation} />
                  : <div className="panel p-5 muted text-sm">
                      暂无评估报告
                    </div>
              )}

              {tab === "Configuration" && (
                <section className="panel p-5">
                  {Object.entries(detail.config).map(
                    ([key, value]) => (
                      <div
                        key={key}
                        className="flex justify-between gap-5 py-3 border-b text-xs"
                        style={{ borderColor: "var(--border)" }}
                      >
                        <span className="muted">
                          {key}
                        </span>
                        <span className="font-mono text-right break-all">
                          {typeof value === "object"
                            ? JSON.stringify(value)
                            : String(value)}
                        </span>
                      </div>
                    )
                  )}
                </section>
              )}

              {tab === "Artifacts" && (
                <section className="panel p-5">
                  {detail.files.map(file => (
                    <div
                      key={file.name}
                      className="flex items-center gap-3 py-4 border-b text-sm"
                      style={{ borderColor: "var(--border)" }}
                    >
                      <FileBox size={18} className="muted" />
                      <span>{file.name}</span>
                      <span className="ml-auto muted text-xs">
                        {(file.size_bytes / 1024).toFixed(1)} KB
                      </span>
                    </div>
                  ))}
                </section>
              )}

            </>

          )}

          <p className="text-[11px] muted">
            Research only · 当前实验基于合成患者数据，
            不代表真实临床预测性能。
          </p>

        </>
      )}
      </>}
    </div>
  )
}

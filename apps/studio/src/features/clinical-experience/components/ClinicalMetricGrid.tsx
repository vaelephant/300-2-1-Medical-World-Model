import {
  FEATURE_UNITS,
  PRIMARY_FEATURE_KEYS,
  FEATURE_LABELS,
  type FeatureKey,
  type Visit,
} from "../types"
import LatentStateMatrix from "./LatentStateMatrix"

type Props = {
  visits: Visit[]
  startIndex: number
  active: FeatureKey
  onSelect: (key: FeatureKey) => void
  latent: number[] | null
  latentLoading?: boolean
  stamp?: string
}

function fmt(value: number | null | undefined) {
  return value == null
    ? "—"
    : value.toLocaleString(undefined, { maximumFractionDigits: 2 })
}

function Spark({ series }: { series: (number | null)[] }) {
  const points = series
    .map((v, i) => ({ i, v }))
    .filter(
      (p): p is { i: number; v: number } =>
        p.v != null && Number.isFinite(p.v),
    )
  if (points.length < 2) return <svg width="72" height="28" aria-hidden />
  const min = Math.min(...points.map((p) => p.v))
  const max = Math.max(...points.map((p) => p.v))
  const span = Math.max(max - min, 1e-6)
  const coords = points.map((p) => {
    const x = 2 + (p.i / Math.max(series.length - 1, 1)) * 62
    const y = 24 - ((p.v - min) / span) * 18
    return { x, y }
  })
  const poly = coords.map((c) => `${c.x.toFixed(1)},${c.y.toFixed(1)}`).join(" ")
  const last = coords[coords.length - 1]
  return (
    <svg width="72" height="28" viewBox="0 0 72 28" aria-hidden>
      <polyline
        points={poly}
        fill="none"
        stroke="#A1A1AA"
        strokeWidth="1.5"
      />
      <circle cx={last.x} cy={last.y} r="2.5" fill="#D92D35" />
    </svg>
  )
}

export default function ClinicalMetricGrid({
  visits,
  startIndex,
  active,
  onSelect,
  latent,
  latentLoading,
  stamp,
}: Props) {
  const history = visits.slice(0, startIndex + 1)
  const current = visits[startIndex]

  return (
    <section className="ce-panel ce-panel-right">
      <header className="ce-panel-head">
        <div>
          <h2>Current Observations &amp; State Encoding</h2>
          <p className="sub">
            Multimodal clinical features mapped to 128-D latent vector
          </p>
        </div>
        <span className="ce-mono" style={{ color: "var(--ce-variant)" }}>
          {stamp ?? "—"}
        </span>
      </header>

      <div className="ce-obs-grid">
        {PRIMARY_FEATURE_KEYS.map((key) => {
          const series = history.map((v) => v.features[key] ?? null)
          const unit = FEATURE_UNITS[key]
          return (
            <button
              key={key}
              type="button"
              className="ce-obs-card"
              data-active={active === key}
              onClick={() => onSelect(key)}
            >
              <div>
                <span className="name">{FEATURE_LABELS[key]}</span>
                <span className="val">
                  {fmt(current?.features[key])}
                  {unit ? <span className="unit">{unit}</span> : null}
                </span>
              </div>
              <Spark series={series} />
            </button>
          )
        })}
      </div>

      <LatentStateMatrix values={latent} loading={latentLoading} />
    </section>
  )
}

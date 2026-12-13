import {
  FEATURE_KEYS,
  FEATURE_LABELS,
  FEATURE_UNITS,
  type FeatureKey,
  type Visit,
} from "../types"

type Props = {
  visits: Visit[]
  startIndex: number
  active: FeatureKey
  onSelect: (key: FeatureKey) => void
}

function fmt(value: number | null | undefined) {
  return value == null ? "—" : value.toLocaleString(undefined, { maximumFractionDigits: 2 })
}

function Spark({ series }: { series: (number | null)[] }) {
  const points = series
    .map((v, i) => ({ i, v }))
    .filter((p): p is { i: number; v: number } => p.v != null && Number.isFinite(p.v))
  if (points.length < 2) {
    return <div className="ce-spark" />
  }
  const min = Math.min(...points.map((p) => p.v))
  const max = Math.max(...points.map((p) => p.v))
  const span = Math.max(max - min, 1e-6)
  const path = points
    .map((p, idx) => {
      const x = (p.i / Math.max(series.length - 1, 1)) * 100
      const y = 26 - ((p.v - min) / span) * 22
      return `${idx === 0 ? "M" : "L"}${x.toFixed(2)} ${y.toFixed(2)}`
    })
    .join(" ")
  return (
    <svg className="ce-spark" viewBox="0 0 100 28" preserveAspectRatio="none">
      <path d={path} fill="none" stroke="#a1a1aa" strokeWidth="1.4" />
      {points.at(-1) && (
        <circle
          cx={(points.at(-1)!.i / Math.max(series.length - 1, 1)) * 100}
          cy={26 - ((points.at(-1)!.v - min) / span) * 22}
          r="2.2"
          fill="#d92d35"
        />
      )}
    </svg>
  )
}

export default function ClinicalMetricGrid({
  visits,
  startIndex,
  active,
  onSelect,
}: Props) {
  const history = visits.slice(0, startIndex + 1)
  const current = visits[startIndex]

  return (
    <div className="ce-panel p-4 ce-scroll">
      <p className="ce-eyebrow">Clinical Markers</p>
      <p className="text-sm font-medium mb-2">临床指标 · 历史趋势</p>
      {FEATURE_KEYS.map((key) => {
        const series = history.map((v) => v.features[key] ?? null)
        const unit = FEATURE_UNITS[key]
        return (
          <button
            key={key}
            type="button"
            className="ce-metric-row w-full text-left"
            style={{
              background:
                active === key ? "rgba(217, 45, 53, 0.04)" : "transparent",
            }}
            onClick={() => onSelect(key)}
          >
            <div>
              <div className="font-medium">{FEATURE_LABELS[key]}</div>
              <div className="text-[10px]" style={{ color: "var(--ce-faint)" }}>
                {key}
                {unit ? ` · ${unit}` : ""}
              </div>
            </div>
            <Spark series={series} />
            <div className="text-right font-medium">
              {fmt(current?.features[key])}
            </div>
          </button>
        )
      })}
    </div>
  )
}

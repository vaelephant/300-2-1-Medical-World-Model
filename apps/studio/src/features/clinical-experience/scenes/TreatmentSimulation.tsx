import { useEffect, useMemo } from "react"
import {
  CartesianGrid,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts"

import { useClinical } from "../ClinicalContext"
import { projectStates } from "../lib/pca"
import { FEATURE_LABELS, FEATURE_UNITS } from "../types"

export default function TreatmentSimulation() {
  const {
    scenarioForecasts,
    feature,
    setFeature,
    overlayView,
    setOverlayView,
    playhead,
    setPlayhead,
    playing,
    setPlaying,
    dose,
    setDose,
    modality,
    setModality,
    forecast,
  } = useClinical()

  const maxFrame = Math.max(
    0,
    ...scenarioForecasts.map((s) => s.forecast.predictions.length),
  )
  const frame = Math.min(playhead, maxFrame)

  useEffect(() => {
    if (!playing) return
    if (playhead >= maxFrame) setPlaying(false)
  }, [playing, playhead, maxFrame, setPlaying])

  const overlayData = useMemo(() => {
    const days = new Map<number, Record<string, number | null>>()
    const hist = forecast?.history ?? []
    hist.forEach((v) => {
      days.set(v.day, {
        day: v.day,
        history: v.features[feature] as number | null,
      })
    })
    scenarioForecasts.forEach(({ scenario, forecast: f }) => {
      f.predictions.slice(0, frame).forEach((p) => {
        const row = days.get(p.day) ?? { day: p.day }
        row[`s${scenario.id}`] = p.features[feature]
        days.set(p.day, row)
      })
    })
    return [...days.values()].sort(
      (a, b) => Number(a.day) - Number(b.day),
    )
  }, [scenarioForecasts, feature, frame, forecast])

  const branchStates = useMemo(() => {
    return scenarioForecasts.map(({ scenario, forecast: f }) => ({
      name: scenario.name,
      color: scenario.color,
      states: [f.initial_latent, ...f.predictions.map((p) => p.latent)],
    }))
  }, [scenarioForecasts])

  const pca = useMemo(
    () => projectStates(branchStates.flatMap((b) => b.states)),
    [branchStates],
  )

  return (
    <div className="ce-journey">
      <div className="ce-title-row">
        <div>
          <h1>One Patient. Multiple Possible Futures.</h1>
          <p className="zh">同一个患者，不同的未来。</p>
        </div>
        <span className="ce-badge">
          HYPOTHETICAL SCENARIOS · NO TREATMENT RECOMMENDATION
        </span>
      </div>

      <div
        className="ce-panel"
        style={{
          flexDirection: "row",
          flexWrap: "wrap",
          gap: 10,
          alignItems: "center",
          flexShrink: 0,
        }}
      >
        <span className="ce-mono" style={{ color: "var(--ce-variant)" }}>
          Shared initial state · Same horizon / interval / scale
        </span>
        <div style={{ display: "flex", gap: 4 }}>
          <button
            type="button"
            className="ce-btn"
            data-active={overlayView}
            onClick={() => setOverlayView(true)}
          >
            Overlay View
          </button>
          <button
            type="button"
            className="ce-btn"
            data-active={!overlayView}
            onClick={() => setOverlayView(false)}
          >
            Split View
          </button>
        </div>
        <label className="ce-label-sm">
          Relative intensity
          <input
            type="range"
            min={0.5}
            max={1.5}
            step={0.1}
            value={dose}
            onChange={(e) => setDose(Number(e.target.value))}
          />
        </label>
        <button
          type="button"
          className="ce-btn"
          onClick={() => {
            setPlayhead(0)
            setPlaying(true)
          }}
        >
          Play Branching Futures
        </button>
      </div>

      <div
        className="ce-grid"
        style={{
          gridTemplateColumns: overlayView
            ? "minmax(0, 1.5fr) minmax(0, 1fr)"
            : "repeat(3, minmax(0, 1fr))",
        }}
      >
        {overlayView ? (
          <>
            <section className="ce-panel" style={{ minHeight: 320 }}>
              <header className="ce-panel-head">
                <div>
                  <h2>Branching Futures · {FEATURE_LABELS[feature]}</h2>
                  <p className="sub">Three scenarios from one t₀</p>
                </div>
              </header>
              <div style={{ width: "100%", height: 280 }}>
                <ResponsiveContainer>
                  <ComposedChart data={overlayData}>
                    <CartesianGrid stroke="#E5E5E5" />
                    <XAxis dataKey="day" tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Line
                      type="monotone"
                      dataKey="history"
                      stroke="#A1A1AA"
                      strokeWidth={2}
                      dot={false}
                      connectNulls
                    />
                    {scenarioForecasts.map(({ scenario }) => (
                      <Line
                        key={scenario.id}
                        type="monotone"
                        dataKey={`s${scenario.id}`}
                        name={scenario.name}
                        stroke={scenario.color}
                        strokeWidth={scenario.id === "A" ? 2.4 : 2}
                        dot={false}
                        connectNulls
                      />
                    ))}
                  </ComposedChart>
                </ResponsiveContainer>
              </div>
            </section>

            <section className="ce-panel">
              <header className="ce-panel-head">
                <div>
                  <h2>Latent Trajectory Fork</h2>
                  <p className="sub">PCA on shared + scenario latents</p>
                </div>
              </header>
              {pca && (
                <svg viewBox="0 0 360 260" className="w-full">
                  {(() => {
                    let offset = 0
                    const groups = branchStates.map((b) => {
                      const pts = pca.points.slice(offset, offset + b.states.length)
                      offset += b.states.length
                      return { ...b, pts }
                    })
                    const xs = pca.points.map((p) => p.x)
                    const ys = pca.points.map((p) => p.y)
                    const minX = Math.min(...xs)
                    const maxX = Math.max(...xs)
                    const minY = Math.min(...ys)
                    const maxY = Math.max(...ys)
                    const sc = Math.min(
                      280 / Math.max(maxX - minX, 1e-9),
                      180 / Math.max(maxY - minY, 1e-9),
                    )
                    const X = (v: number) => 180 + (v - (minX + maxX) / 2) * sc
                    const Y = (v: number) => 130 - (v - (minY + maxY) / 2) * sc
                    return groups.map((g) => (
                      <g key={g.name}>
                        <polyline
                          points={g.pts
                            .slice(0, frame + 1)
                            .map((p) => `${X(p.x)},${Y(p.y)}`)
                            .join(" ")}
                          fill="none"
                          stroke={g.color}
                          strokeWidth="2"
                        />
                        {g.pts[0] && (
                          <circle
                            cx={X(g.pts[0].x)}
                            cy={Y(g.pts[0].y)}
                            r="5"
                            fill="#171717"
                          />
                        )}
                      </g>
                    ))
                  })()}
                </svg>
              )}
              <div className="ce-legend" style={{ marginTop: 8 }}>
                {scenarioForecasts.map(({ scenario }) => (
                  <button
                    key={scenario.id}
                    type="button"
                    className="ce-btn"
                    data-active={modality === scenario.modality}
                    onClick={() => setModality(scenario.modality)}
                  >
                    <span
                      style={{
                        width: 8,
                        height: 8,
                        borderRadius: 999,
                        background: scenario.color,
                      }}
                    />
                    {scenario.id}. {scenario.name}
                  </button>
                ))}
              </div>
            </section>
          </>
        ) : (
          scenarioForecasts.map(({ scenario, forecast: f }) => {
            const data = [
              ...f.history.map((v) => ({
                day: v.day,
                history: v.features[feature],
              })),
              ...f.predictions.slice(0, frame).map((p) => ({
                day: p.day,
                pred: p.features[feature],
              })),
            ]
            return (
              <section key={scenario.id} className="ce-panel">
                <header className="ce-panel-head">
                  <div>
                    <h2 style={{ color: scenario.color }}>
                      {scenario.id}. {scenario.name}
                    </h2>
                    <p className="sub">{FEATURE_LABELS[feature]}</p>
                  </div>
                </header>
                <div style={{ width: "100%", height: 200 }}>
                  <ResponsiveContainer>
                    <ComposedChart data={data}>
                      <CartesianGrid stroke="#E5E5E5" />
                      <XAxis dataKey="day" tick={{ fontSize: 10 }} />
                      <YAxis tick={{ fontSize: 10 }} />
                      <Line
                        type="monotone"
                        dataKey="history"
                        stroke="#A1A1AA"
                        dot={false}
                        connectNulls
                      />
                      <Line
                        type="monotone"
                        dataKey="pred"
                        stroke={scenario.color}
                        strokeWidth={2}
                        dot={false}
                        connectNulls
                      />
                    </ComposedChart>
                  </ResponsiveContainer>
                </div>
              </section>
            )
          })
        )}
      </div>

      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        {(["afp", "alt", "albumin", "tbil", "platelet"] as const).map((key) => (
          <button
            key={key}
            type="button"
            className="ce-btn"
            data-active={feature === key}
            onClick={() => setFeature(key)}
          >
            {FEATURE_LABELS[key]} ({FEATURE_UNITS[key]})
          </button>
        ))}
      </div>
    </div>
  )
}

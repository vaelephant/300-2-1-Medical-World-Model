import { useEffect, useMemo } from "react"
import {
  Area,
  CartesianGrid,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts"

import { useClinical } from "../ClinicalContext"
import {
  FEATURE_KEYS,
  FEATURE_LABELS,
  FEATURE_UNITS,
  type FeatureKey,
} from "../types"

export default function FuturePrediction() {
  const {
    forecast,
    feature,
    setFeature,
    horizon,
    setHorizon,
    intervalDays,
    setIntervalDays,
    intervalMethod,
    setIntervalMethod,
    showBands,
    setShowBands,
    playhead,
    setPlayhead,
    playing,
    setPlaying,
    visits,
    startIndex,
  } = useClinical()

  const hist = forecast?.history ?? visits.slice(0, startIndex + 1)
  const preds = forecast?.predictions ?? []
  const maxFrame = preds.length
  const frame = Math.min(playhead, maxFrame)

  useEffect(() => {
    if (!playing) return
    if (playhead >= maxFrame) setPlaying(false)
  }, [playing, playhead, maxFrame, setPlaying])

  const chart = useMemo(() => {
    const rows: Record<string, number | null>[] = hist.map((v) => ({
      day: v.day,
      history: v.features[feature] as number | null,
      prediction: v.index === startIndex ? (v.features[feature] as number) : null,
      band80lo: null,
      band80hi: null,
      band90lo: null,
      band90hi: null,
      band95lo: null,
      band95hi: null,
    }))
    preds.slice(0, Math.max(frame, 0)).forEach((p) => {
      const b80 = p.intervals?.["80"]?.[feature]
      const b90 = p.intervals?.["90"]?.[feature]
      const b95 = p.intervals?.["95"]?.[feature]
      rows.push({
        day: p.day,
        history: null,
        prediction: p.features[feature],
        band80lo: b80?.lower ?? null,
        band80hi: b80?.upper ?? null,
        band90lo: b90?.lower ?? null,
        band90hi: b90?.upper ?? null,
        band95lo: b95?.lower ?? null,
        band95hi: b95?.upper ?? null,
      })
    })
    return rows
  }, [hist, preds, feature, frame, startIndex])

  return (
    <div className="ce-journey">
      <div className="ce-title-row">
        <div>
          <h1>Seeing the Possible Future.</h1>
          <p className="zh">预测未来患者状态及其不确定性。</p>
        </div>
        <span className="ce-badge">MOCK FORECAST · NOT LIVE INFERENCE</span>
      </div>

      <div
        className="ce-panel"
        style={{
          flexDirection: "row",
          flexWrap: "wrap",
          gap: 12,
          alignItems: "center",
          flexShrink: 0,
        }}
      >
        <label className="ce-label-sm">
          Horizon
          <select
            className="ce-select"
            style={{ width: 72 }}
            value={horizon}
            onChange={(e) => setHorizon(Number(e.target.value))}
          >
            {[1, 2, 3, 4, 5].map((h) => (
              <option key={h} value={h}>
                {h}
              </option>
            ))}
          </select>
        </label>
        <label className="ce-label-sm">
          Interval
          <select
            className="ce-select"
            style={{ width: 88 }}
            value={intervalDays}
            onChange={(e) => setIntervalDays(Number(e.target.value))}
          >
            {[30, 60, 90, 120].map((d) => (
              <option key={d} value={d}>
                {d}d
              </option>
            ))}
          </select>
        </label>
        <label className="ce-label-sm">
          Method
          <select
            className="ce-select"
            style={{ width: 110 }}
            value={intervalMethod}
            onChange={(e) =>
              setIntervalMethod(e.target.value as "gaussian" | "conformal")
            }
          >
            <option value="gaussian">Gaussian</option>
            <option value="conformal">Conformal</option>
          </select>
        </label>
        <label className="ce-label-sm" style={{ display: "flex", gap: 6 }}>
          <input
            type="checkbox"
            checked={showBands}
            onChange={(e) => setShowBands(e.target.checked)}
          />
          Show intervals
        </label>
        <button
          type="button"
          className="ce-btn"
          onClick={() => {
            setPlayhead(0)
            setPlaying(true)
          }}
        >
          Play Forecast
        </button>
        <button
          type="button"
          className="ce-btn"
          onClick={() => setPlaying(false)}
        >
          Pause
        </button>
        <button
          type="button"
          className="ce-btn"
          onClick={() => {
            setPlayhead(0)
            setPlaying(false)
          }}
        >
          Replay
        </button>
      </div>

      <div
        className="ce-grid"
        style={{ gridTemplateColumns: "minmax(0, 1.7fr) minmax(0, 1fr)" }}
      >
        <section className="ce-panel" style={{ minHeight: 360 }}>
          <header className="ce-panel-head">
            <div>
              <h2>
                {FEATURE_LABELS[feature]} Forecast
              </h2>
              <p className="sub">
                Nested 80 / 90 / 95% bands · {intervalMethod}
              </p>
            </div>
          </header>
          <div style={{ width: "100%", height: 300 }}>
            <ResponsiveContainer>
              <ComposedChart data={chart} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
                <CartesianGrid stroke="#E5E5E5" strokeDasharray="3 3" />
                <XAxis dataKey="day" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                {showBands && (
                  <>
                    <Area
                      type="monotone"
                      dataKey="band95hi"
                      stroke="none"
                      fill="#D92D35"
                      fillOpacity={0.07}
                      connectNulls
                    />
                    <Area
                      type="monotone"
                      dataKey="band95lo"
                      stroke="none"
                      fill="#F5F5F7"
                      fillOpacity={1}
                      connectNulls
                    />
                    <Area
                      type="monotone"
                      dataKey="band90hi"
                      stroke="none"
                      fill="#D92D35"
                      fillOpacity={0.12}
                      connectNulls
                    />
                    <Area
                      type="monotone"
                      dataKey="band90lo"
                      stroke="none"
                      fill="#F5F5F7"
                      fillOpacity={1}
                      connectNulls
                    />
                    <Area
                      type="monotone"
                      dataKey="band80hi"
                      stroke="none"
                      fill="#D92D35"
                      fillOpacity={0.18}
                      connectNulls
                    />
                    <Area
                      type="monotone"
                      dataKey="band80lo"
                      stroke="none"
                      fill="#F5F5F7"
                      fillOpacity={1}
                      connectNulls
                    />
                  </>
                )}
                <Line
                  type="monotone"
                  dataKey="history"
                  stroke="#A1A1AA"
                  strokeWidth={2}
                  dot={false}
                  connectNulls
                />
                <Line
                  type="monotone"
                  dataKey="prediction"
                  stroke="#D92D35"
                  strokeWidth={2.4}
                  dot={{ r: 3, fill: "#D92D35" }}
                  connectNulls
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="ce-panel">
          <header className="ce-panel-head">
            <div>
              <h2>Clinical Markers</h2>
              <p className="sub">Click to switch forecast target</p>
            </div>
          </header>
          <div className="ce-scroll" style={{ maxHeight: 340 }}>
            {FEATURE_KEYS.map((key) => {
              const last =
                frame > 0
                  ? preds[Math.min(frame, preds.length) - 1]?.features[key]
                  : hist.at(-1)?.features[key]
              return (
                <button
                  key={key}
                  type="button"
                  className="ce-obs-card"
                  style={{ width: "100%", marginBottom: 6 }}
                  data-active={feature === key}
                  onClick={() => setFeature(key as FeatureKey)}
                >
                  <div>
                    <span className="name">{FEATURE_LABELS[key]}</span>
                    <span className="val">
                      {last != null ? Number(last).toFixed(2) : "—"}
                      <span className="unit">{FEATURE_UNITS[key]}</span>
                    </span>
                  </div>
                </button>
              )
            })}
          </div>
        </section>
      </div>
    </div>
  )
}

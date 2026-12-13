import { useMemo } from "react"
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
import LatentStateMatrix from "../components/LatentStateMatrix"
import { getForecastFromBundle, MOCK_BUNDLE } from "../mock/generate"
import { FEATURE_LABELS } from "../types"

export default function DigitalTwinUpdate() {
  const {
    visits,
    startIndex,
    latents,
    feature,
    revealCount,
    revealNext,
    resetReveal,
    followUps,
    followUpLatents,
    revealedVisits,
    intervalDays,
    intervalMethod,
  } = useClinical()

  const priorForecast = useMemo(
    () =>
      getForecastFromBundle(MOCK_BUNDLE, {
        start_index: startIndex,
        horizon: 3,
        interval_days: intervalDays,
        modality: "none",
        interval_method: intervalMethod,
      }),
    [startIndex, intervalDays, intervalMethod],
  )

  const hist = visits.slice(0, startIndex + 1)
  const priorPreds = priorForecast?.predictions ?? []

  const chart = useMemo(() => {
    const rows: Record<string, number | null>[] = hist.map((v) => ({
      day: v.day,
      history: v.features[feature] as number | null,
      prior: null,
      updated: null,
      newObs: null,
    }))
    // prior prediction dashed
    priorPreds.forEach((p) => {
      rows.push({
        day: p.day,
        history: null,
        prior: p.features[feature],
        updated: null,
        newObs: null,
      })
    })
    // revealed observations
    revealedVisits.forEach((v, i) => {
      rows.push({
        day: v.day,
        history: null,
        prior: null,
        updated: null,
        newObs: v.features[feature] as number | null,
      })
      // simple updated forecast shift after each reveal
      if (priorPreds[i]) {
        const shift =
          (Number(v.features[feature] ?? 0) -
            Number(priorPreds[i].features[feature] ?? 0)) *
          0.6
        priorPreds.forEach((p, j) => {
          if (j >= i) {
            const existing = rows.find((r) => r.day === p.day)
            if (existing) {
              existing.updated = Number(
                (p.features[feature] + shift * (1 - (j - i) * 0.15)).toFixed(2),
              )
            }
          }
        })
      }
    })
    return rows.sort((a, b) => Number(a.day) - Number(b.day))
  }, [hist, priorPreds, revealedVisits, feature])

  const zBefore = latents[startIndex] ?? null
  const zAfter =
    revealCount > 0
      ? followUpLatents[revealCount - 1] ?? zBefore
      : zBefore

  const deltas = useMemo(() => {
    if (revealCount === 0 || !priorPreds[0]) return []
    const obs = revealedVisits[revealCount - 1]
    const prior = priorPreds[Math.min(revealCount - 1, priorPreds.length - 1)]
    return (["afp", "albumin", "tbil", "platelet"] as const).map((key) => {
      const o = Number(obs?.features[key] ?? 0)
      const p = Number(prior?.features[key] ?? 0)
      return { key, prior: p, observed: o, delta: o - p }
    })
  }, [revealCount, revealedVisits, priorPreds])

  return (
    <div className="ce-journey">
      <div className="ce-title-row">
        <div>
          <h1>A Digital Twin That Evolves With the Patient.</h1>
          <p className="zh">随患者真实观测持续更新的数字孪生。</p>
        </div>
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          <span className="ce-mono" style={{ color: "var(--ce-variant)" }}>
            State assimilation only · Mock weights frozen
          </span>
          <button
            type="button"
            className="ce-btn"
            style={{
              background: "var(--ce-medical-red)",
              borderColor: "var(--ce-medical-red)",
              color: "#fff",
            }}
            onClick={revealNext}
            disabled={revealCount >= followUps.length}
          >
            Reveal Next Observation · 加载下一次随访观测
          </button>
          <button type="button" className="ce-btn" onClick={resetReveal}>
            Reset
          </button>
        </div>
      </div>

      <div
        className="ce-grid"
        style={{ gridTemplateColumns: "minmax(0, 1.6fr) minmax(0, 1fr)" }}
      >
        <section className="ce-panel" style={{ minHeight: 340 }}>
          <header className="ce-panel-head">
            <div>
              <h2>
                Longitudinal State Assimilation ({FEATURE_LABELS[feature]})
              </h2>
              <p className="sub">
                Prior prediction retained as dashed gray · Updated after reveal
              </p>
            </div>
          </header>
          <div style={{ width: "100%", height: 300 }}>
            <ResponsiveContainer>
              <ComposedChart data={chart}>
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
                <Line
                  type="monotone"
                  dataKey="prior"
                  stroke="#A1A1AA"
                  strokeWidth={2}
                  strokeDasharray="5 4"
                  dot={false}
                  connectNulls
                  name="Prior Pred (t₀)"
                />
                <Line
                  type="monotone"
                  dataKey="updated"
                  stroke="#D92D35"
                  strokeWidth={2.4}
                  dot={false}
                  connectNulls
                  name="Updated Pred"
                />
                <Line
                  type="monotone"
                  dataKey="newObs"
                  stroke="#171717"
                  strokeWidth={0}
                  dot={{ r: 5, fill: "#171717" }}
                  connectNulls
                  name="New Observation"
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="ce-panel">
          <header className="ce-panel-head">
            <div>
              <h2>Continuous Assimilation Loop</h2>
              <p className="sub">Observe → Update → Predict → Follow-up</p>
            </div>
          </header>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(4, 1fr)",
              gap: 4,
            }}
          >
            {["Observe", "Update", "Predict", "Follow-up"].map((label, i) => (
              <div
                key={label}
                className="ce-obs-card"
                data-active={revealCount > 0 && i === 1}
                style={{ justifyContent: "center", textAlign: "center" }}
              >
                <span className="name">{label}</span>
              </div>
            ))}
          </div>

          <div style={{ marginTop: 12 }} className="ce-mono">
            Revealed {revealCount}/{followUps.length} follow-ups
          </div>

          <table
            className="ce-mono"
            style={{ width: "100%", fontSize: 11, marginTop: 8 }}
          >
            <thead>
              <tr style={{ color: "var(--ce-variant)", textAlign: "left" }}>
                <th>Feature</th>
                <th>Prior</th>
                <th>Observed</th>
                <th>Delta</th>
              </tr>
            </thead>
            <tbody>
              {deltas.map((d) => (
                <tr key={d.key}>
                  <td>{d.key.toUpperCase()}</td>
                  <td>{d.prior.toFixed(1)}</td>
                  <td>{d.observed.toFixed(1)}</td>
                  <td
                    style={{
                      color:
                        Math.abs(d.delta) > 5
                          ? "var(--ce-medical-red)"
                          : undefined,
                    }}
                  >
                    {d.delta > 0 ? "+" : ""}
                    {d.delta.toFixed(1)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      </div>

      <div
        className="ce-grid"
        style={{ gridTemplateColumns: "1fr 1fr", flex: "0 0 auto" }}
      >
        <section className="ce-panel">
          <LatentStateMatrix values={zBefore} title="Before Update · z(t₀)" />
        </section>
        <section
          className="ce-panel"
          style={{
            borderColor:
              revealCount > 0 ? "var(--ce-medical-red)" : undefined,
          }}
        >
          <LatentStateMatrix
            values={zAfter}
            title={
              revealCount > 0
                ? `After Update · z(t${revealCount})`
                : "After Update · awaiting observation"
            }
          />
        </section>
      </div>
    </div>
  )
}

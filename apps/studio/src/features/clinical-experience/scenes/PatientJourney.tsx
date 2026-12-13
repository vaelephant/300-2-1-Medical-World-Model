import { useMemo } from "react"

import { useClinical } from "../ClinicalContext"
import ClinicalMetricGrid from "../components/ClinicalMetricGrid"
import ClinicalTimeline from "../components/ClinicalTimeline"
import DigitalHuman from "../components/DigitalHuman"
import { presentationConfig } from "../presentation/presentation-config"
import { FEATURE_KEYS } from "../types"

function pickHistory(visits: { index: number; day: number; treatments: string[] }[], startIndex: number) {
  const current = visits[startIndex]
  const withTx = visits
    .filter((v) => v.index < startIndex)
    .filter((v) => v.treatments.some((t) => t && t !== "none"))
  const first = visits[0]
  const mid =
    visits[Math.floor(startIndex / 2)] ??
    visits[Math.max(0, startIndex - 3)]
  const near = visits[Math.max(0, startIndex - 1)]
  const uniq = new Map<number, (typeof visits)[0]>()
  for (const v of [first, mid, ...withTx.slice(0, 2), near, current]) {
    if (v) uniq.set(v.index, v)
  }
  return [...uniq.values()].sort((a, b) => a.index - b.index).slice(-5)
}

export default function PatientJourney() {
  const {
    visits,
    startIndex,
    setStartIndex,
    currentVisit,
    patientId,
    feature,
    setFeature,
    latent,
    loading,
    error,
    patients,
    setPatientId,
    presentationMode,
  } = useClinical()

  const historyNodes = useMemo(
    () => pickHistory(visits, startIndex),
    [visits, startIndex],
  )

  if (error) return <div className="ce-error">{error}</div>
  if (loading && visits.length === 0) {
    return (
      <div className="ce-placeholder">
        <p className="ce-mono">Loading synthetic patient course…</p>
      </div>
    )
  }

  const treatments = [
    ...new Set(
      visits.flatMap((v) => v.treatments).filter((t) => t && t !== "none"),
    ),
  ]
  const firstDay = visits[0]?.day ?? 0
  const lastDay = visits.at(-1)?.day ?? 0
  const months = Math.max(1, Math.round((lastDay - firstDay) / 30))
  const observedNow = currentVisit
    ? FEATURE_KEYS.filter((k) => currentVisit.features[k] != null).length
    : 0
  const completeness = Math.round((observedNow / FEATURE_KEYS.length) * 1000) / 10

  const labKeys = ["afp", "alt", "ast", "tbil", "albumin", "inr", "platelet", "creatinine"] as const
  const imgKeys = ["tumor_size_cm", "tumor_number"] as const
  const labPct = currentVisit
    ? Math.round(
        (labKeys.filter((k) => currentVisit.features[k] != null).length /
          labKeys.length) *
          100,
      )
    : 0
  const imgPct = currentVisit
    ? Math.round(
        (imgKeys.filter((k) => currentVisit.features[k] != null).length /
          imgKeys.length) *
          100,
      )
    : 0

  const curated = patients.filter((p) =>
    (presentationConfig.demoPatientIds as readonly string[]).includes(
      p.patient_id,
    ),
  )

  const stamp = currentVisit
    ? `Day ${Math.round(currentVisit.day)} · V${startIndex + 1}`
    : "—"

  return (
    <div className="ce-journey">
      <div className="ce-title-row">
        <div>
          <h1>Understanding the Patient.</h1>
          <p className="zh">从患者全病程数据中重建疾病状态。</p>
        </div>
        <span className="ce-badge">SYNTHETIC PATIENT · ILLUSTRATIVE DATA</span>
      </div>

      <div className="ce-grid">
        <section className="ce-panel">
          <header className="ce-panel-head">
            <div>
              <h2>Patient Context</h2>
              <p className="sub mono">{patientId}</p>
            </div>
            <span className="ce-accent">HCC</span>
          </header>

          {!presentationMode && (
            <label className="ce-label-sm">
              Demo patient
              <select
                className="ce-select"
                value={patientId}
                onChange={(e) => setPatientId(e.target.value)}
              >
                {curated.map((p) => (
                  <option key={p.patient_id} value={p.patient_id}>
                    {p.patient_id} · {p.visits} visits
                  </option>
                ))}
              </select>
            </label>
          )}

          <div className="ce-context-grid">
            <div className="cell">
              <span className="k">Diagnosis</span>
              <span className="v">Hepatocellular Carcinoma</span>
            </div>
            <div className="cell">
              <span className="k">Cohort</span>
              <span className="v">Synthetic MSP</span>
            </div>
            <div className="cell">
              <span className="k">Observations</span>
              <span className="v ce-mono-md">
                {visits.length} Visits · {months} mo
              </span>
            </div>
            <div className="cell">
              <span className="k">Treatments</span>
              <span className="v ce-mono-md">
                {treatments.length
                  ? `${treatments.length} Recorded · ${treatments.join(", ").toUpperCase()}`
                  : "0 Recorded Events"}
              </span>
            </div>
          </div>

          <div className="ce-vtimeline">
            <div className="ce-vtimeline-head">
              <span className="ce-label-sm" style={{ color: "var(--ce-on)" }}>
                Longitudinal History
              </span>
              <span className="ce-mono" style={{ color: "var(--ce-variant)" }}>
                D{Math.round(firstDay)} → D{Math.round(lastDay)}
              </span>
            </div>
            <div className="ce-vtimeline-track">
              {historyNodes.map((visit) => {
                const tx = visit.treatments.filter((t) => t && t !== "none")
                const active = visit.index === startIndex
                const tag = active
                  ? "CURRENT t₀"
                  : tx.length
                    ? `TX-${String(visit.index + 1).padStart(2, "0")}`
                    : `OBS-${String(visit.index + 1).padStart(2, "0")}`
                const desc = active
                  ? "Current encoded digital twin state"
                  : tx.length
                    ? `Treatment event · ${tx.join(", ").toUpperCase()}`
                    : "Clinical observation visit"
                return (
                  <button
                    key={visit.index}
                    type="button"
                    className="ce-vnode"
                    data-active={active}
                    data-tx={tx.length > 0 && !active}
                    onClick={() => setStartIndex(visit.index)}
                  >
                    <span className="dot" />
                    <div className="row">
                      <span className="day">Day {Math.round(visit.day)}</span>
                      <span className="tag">{tag}</span>
                    </div>
                    <p className="desc">{desc}</p>
                  </button>
                )
              })}
            </div>
          </div>

          <div className="ce-completeness">
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "baseline",
              }}
            >
              <span className="ce-label-sm">Data Completeness</span>
              <span className="ce-mono-md">{completeness}%</span>
            </div>
            <div className="bar">
              <div className="fill" style={{ width: `${completeness}%` }} />
            </div>
            <div className="meta">
              <span>Lab {labPct}%</span>
              <span>Imaging {imgPct}%</span>
              <span>
                Feat {observedNow}/{FEATURE_KEYS.length}
              </span>
            </div>
          </div>
        </section>

        <DigitalHuman
          day={currentVisit ? Math.round(currentVisit.day) : null}
        />

        <ClinicalMetricGrid
          visits={visits}
          startIndex={startIndex}
          active={feature}
          onSelect={setFeature}
          latent={latent}
          latentLoading={loading && !latent}
          stamp={stamp}
        />
      </div>

      <ClinicalTimeline
        visits={visits}
        startIndex={startIndex}
        onSelect={setStartIndex}
      />
    </div>
  )
}

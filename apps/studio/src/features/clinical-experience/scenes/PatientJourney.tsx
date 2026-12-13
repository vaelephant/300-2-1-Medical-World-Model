import { useEffect, useMemo } from "react"

import { useClinical } from "../ClinicalContext"
import ClinicalMetricGrid from "../components/ClinicalMetricGrid"
import ClinicalTimeline from "../components/ClinicalTimeline"
import DigitalHuman from "../components/DigitalHuman"
import { FEATURE_KEYS } from "../types"

export default function PatientJourney() {
  const {
    visits,
    startIndex,
    setStartIndex,
    currentVisit,
    currentLatent,
    patientId,
    feature,
    setFeature,
    meta,
    latents,
    playing,
    playhead,
    setPlayhead,
    setPlaying,
  } = useClinical()

  // Auto-advance visit while playing on this scene
  useEffect(() => {
    if (!playing) return
    const next = Math.min(visits.length - 1, playhead % visits.length)
    setStartIndex(next)
  }, [playing, playhead, visits.length, setStartIndex])

  const treatments = useMemo(
    () =>
      [
        ...new Set(
          visits.flatMap((v) => v.treatments).filter((t) => t && t !== "none"),
        ),
      ],
    [visits],
  )
  const firstDay = visits[0]?.day ?? 0
  const lastDay = visits.at(-1)?.day ?? 0
  const months = Math.max(1, Math.round((lastDay - firstDay) / 30))
  const observedNow = currentVisit
    ? FEATURE_KEYS.filter((k) => currentVisit.features[k] != null).length
    : 0
  const completeness =
    Math.round((observedNow / FEATURE_KEYS.length) * 1000) / 10

  const historyNodes = useMemo(() => {
    const withTx = visits.filter((v) =>
      v.treatments.some((t) => t && t !== "none"),
    )
    const picks = [
      visits[0],
      withTx[0],
      visits[Math.floor(startIndex / 2)],
      visits[Math.max(0, startIndex - 1)],
      visits[startIndex],
    ].filter(Boolean)
    const map = new Map(picks.map((v) => [v!.index, v!]))
    return [...map.values()].sort((a, b) => a.index - b.index).slice(-5)
  }, [visits, startIndex])

  return (
    <div className="ce-journey ce-reveal">
      <div className="ce-title-row">
        <div>
          <h1>Understanding the Patient.</h1>
          <p className="zh">从患者全病程数据中重建疾病状态。</p>
        </div>
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          <span className="ce-badge">SYNTHETIC PATIENT · MOCK DEMO</span>
          <button
            type="button"
            className="ce-btn"
            onClick={() => {
              setPlayhead(0)
              setPlaying(true)
            }}
          >
            Play Course
          </button>
        </div>
      </div>

      <div className="ce-grid">
        <section className="ce-panel">
          <header className="ce-panel-head">
            <div>
              <h2>Patient Context</h2>
              <p className="sub mono">{patientId}</p>
            </div>
            <span className="ce-accent">{meta?.stage_label ?? "HCC"}</span>
          </header>

          <div className="ce-context-grid">
            <div className="cell">
              <span className="k">Diagnosis</span>
              <span className="v">{meta?.diagnosis ?? "HCC"}</span>
            </div>
            <div className="cell">
              <span className="k">Etiology / Reserve</span>
              <span className="v">{meta?.etiology ?? "Synthetic"}</span>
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
                {treatments.length} Recorded Events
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
                    ? `${tx.join(", ").toUpperCase()} event`
                    : "Clinical observation visit"
                return (
                  <button
                    key={visit.index}
                    type="button"
                    className="ce-vnode"
                    data-active={active}
                    data-tx={tx.length > 0 && !active}
                    onClick={() => {
                      setPlaying(false)
                      setStartIndex(visit.index)
                    }}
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
              }}
            >
              <span className="ce-label-sm">Data Completeness</span>
              <span className="ce-mono-md">{completeness}%</span>
            </div>
            <div className="bar">
              <div className="fill" style={{ width: `${completeness}%` }} />
            </div>
            <div className="meta">
              <span>
                Feat {observedNow}/{FEATURE_KEYS.length}
              </span>
              <span>Latent {latents[startIndex] ? "128-D" : "—"}</span>
              <span>Mock</span>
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
          latent={currentLatent}
          stamp={
            currentVisit
              ? `Day ${Math.round(currentVisit.day)} · V${startIndex + 1}`
              : "—"
          }
        />
      </div>

      <ClinicalTimeline
        visits={visits}
        startIndex={startIndex}
        onSelect={(i) => {
          setPlaying(false)
          setStartIndex(i)
        }}
      />
    </div>
  )
}

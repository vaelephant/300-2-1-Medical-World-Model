import { Link } from "react-router-dom"
import { Maximize2, Minimize2, MonitorPlay } from "lucide-react"

import { useClinical } from "./ClinicalContext"
import { SCENE_META } from "./types"

type Props = { children: React.ReactNode }

export default function ClinicalLayout({ children }: Props) {
  const {
    scene,
    setScene,
    patientId,
    modelVersion,
    connected,
    packageReady,
    presentationMode,
    setPresentationMode,
    currentVisit,
  } = useClinical()

  async function toggleFullscreen() {
    if (!document.fullscreenElement) {
      await document.documentElement.requestFullscreen()
    } else {
      await document.exitFullscreen()
    }
  }

  const dayLabel =
    currentVisit != null ? `Day ${Math.round(currentVisit.day)}` : "—"

  return (
    <div className="ce-shell">
      <header className="ce-header">
        <div className="ce-brand">
          <span className="ce-brand-mark" />
          <span className="ce-brand-name">TSD · MWM 1.0</span>
          <span className="ce-brand-sep">|</span>
          <div className="ce-brand-sub">
            <span className="ce-brand-sub-en">Medical World Model</span>
            <span className="ce-brand-sub-zh">医疗世界模型</span>
          </div>
          <span className="ce-chip-org">DR.SeeK</span>
        </div>

        <div className="ce-header-actions">
          <div className="ce-patient-chip">
            <span className="dot" />
            <span className="ce-mono">{patientId}</span>
            <span className="ce-brand-sep">·</span>
            <span className="ce-label-sm">HCC · Synthetic</span>
          </div>
          {modelVersion && (
            <span className="ce-mono" style={{ color: "var(--ce-variant)" }}>
              {modelVersion}
            </span>
          )}
          {!presentationMode && (
            <Link to="/" className="ce-btn">
              Studio
            </Link>
          )}
          <button
            type="button"
            className="ce-btn"
            data-active={presentationMode}
            onClick={() => setPresentationMode(!presentationMode)}
          >
            <MonitorPlay size={14} className="accent" />
            Presentation Mode
          </button>
          <button
            type="button"
            className="ce-btn ce-btn-icon"
            aria-label="Fullscreen"
            onClick={() => void toggleFullscreen()}
          >
            {document.fullscreenElement ? (
              <Minimize2 size={14} />
            ) : (
              <Maximize2 size={14} />
            )}
          </button>
        </div>
      </header>

      <nav className="ce-nav" aria-label="Primary application stages">
        <div className="ce-nav-list">
          {SCENE_META.map((item) => (
            <button
              key={item.id}
              type="button"
              className="ce-nav-item"
              data-active={scene === item.id}
              disabled={!item.available}
              title={item.available ? item.zh : "Coming in a later phase"}
              onClick={() => item.available && setScene(item.id)}
            >
              <span className="idx">{item.index}</span>
              <span className="en">{item.en}</span>
              <span className="zh">{item.zh}</span>
            </button>
          ))}
        </div>
        <span className="ce-mono" style={{ color: "var(--ce-variant)" }}>
          Origin t₀: {dayLabel}
        </span>
      </nav>

      <main className="ce-main">{children}</main>

      <footer className="ce-footer">
        <div className="ce-footer-left">
          <span
            className="status"
            data-bad={!(connected && packageReady)}
          >
            <span className="dot" />
            {connected && packageReady
              ? "Model Connected · MWM-1.0"
              : "Model Unavailable"}
          </span>
          <span>Observation Time: {dayLabel}</span>
        </div>
        <div className="ce-footer-right">
          <span>Synthetic Patient</span>
          <span>Research Use Only</span>
        </div>
      </footer>
    </div>
  )
}

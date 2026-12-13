import { Link } from "react-router-dom"
import { Maximize2, Minimize2, MonitorPlay } from "lucide-react"

import { useClinical } from "./ClinicalContext"
import PresentationController from "./components/PresentationController"
import { SCENE_META } from "./types"

type Props = { children: React.ReactNode }

export default function ClinicalLayout({ children }: Props) {
  const {
    scene,
    setScene,
    patientId,
    modelVersion,
    meta,
    presentationMode,
    setPresentationMode,
    hideChrome,
    setHideChrome,
    setAutoPlay,
    currentVisit,
    dataMode,
    disclaimer,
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
    <div className="ce-shell" data-presentation={presentationMode}>
      {!hideChrome && (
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
              <span className="ce-label-sm">
                {meta
                  ? `${meta.sex_label} · ${meta.age_years}y · HCC`
                  : "HCC · Synthetic"}
              </span>
            </div>
            <span className="ce-mono" style={{ color: "var(--ce-variant)" }}>
              {modelVersion}
            </span>
            <span className="ce-badge">MOCK DEMO</span>
            {!presentationMode && (
              <Link to="/studio" className="ce-btn">
                Studio
              </Link>
            )}
            <button
              type="button"
              className="ce-btn"
              data-active={presentationMode}
              onClick={() => {
                setPresentationMode(!presentationMode)
                if (!presentationMode) setAutoPlay(true)
              }}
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
      )}

      {!hideChrome && (
        <nav className="ce-nav" aria-label="Primary application stages">
          <div className="ce-nav-list">
            {SCENE_META.map((item) => (
              <button
                key={item.id}
                type="button"
                className="ce-nav-item"
                data-active={scene === item.id}
                disabled={!item.available}
                onClick={() => item.available && setScene(item.id)}
              >
                <span className="idx">{item.index}</span>
                <span className="en">{item.en}</span>
                <span className="zh">{item.zh}</span>
              </button>
            ))}
          </div>
          <span className="ce-mono" style={{ color: "var(--ce-variant)" }}>
            Origin t₀: {dayLabel} · {dataMode.toUpperCase()}
          </span>
        </nav>
      )}

      <main className="ce-main">{children}</main>

      {!hideChrome && (
        <footer className="ce-footer">
          <div className="ce-footer-left">
            <span className="status">
              <span className="dot" />
              Mock Provider · MWM-1.0 Demo
            </span>
            <span>Observation Time: {dayLabel}</span>
          </div>
          <div className="ce-footer-right">
            <span>{disclaimer}</span>
          </div>
        </footer>
      )}

      <PresentationController />
      {hideChrome && (
        <button
          type="button"
          className="ce-btn"
          style={{ position: "fixed", top: 12, right: 12, zIndex: 50, opacity: 0.35 }}
          onClick={() => setHideChrome(false)}
        >
          Show UI
        </button>
      )}
    </div>
  )
}

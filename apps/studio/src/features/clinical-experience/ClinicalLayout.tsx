import { Link } from "react-router-dom"
import { Maximize2, Minimize2, RefreshCw } from "lucide-react"

import { useClinical } from "./ClinicalContext"
import { SCENE_META } from "./types"

type Props = {
  children: React.ReactNode
}

export default function ClinicalLayout({ children }: Props) {
  const {
    scene,
    setScene,
    patientId,
    modelLabel,
    modelVersion,
    connected,
    packageReady,
    presentationMode,
    setPresentationMode,
    currentVisit,
    forecast,
    refresh,
  } = useClinical()

  async function toggleFullscreen() {
    if (!document.fullscreenElement) {
      await document.documentElement.requestFullscreen()
    } else {
      await document.exitFullscreen()
    }
  }

  return (
    <div className="ce-shell">
      <header className="ce-header">
        <div className="flex items-center gap-3 min-w-0">
          <span className="ce-brand-mark" />
          <div className="min-w-0">
            <div className="text-sm font-semibold tracking-tight">
              TSD · MWM 1.0
            </div>
            <div className="text-[11px]" style={{ color: "var(--ce-muted)" }}>
              Medical World Model · Clinical Experience
            </div>
          </div>
        </div>

        <div className="hidden md:flex items-center gap-4 text-xs" style={{ color: "var(--ce-muted)" }}>
          <span>
            Patient <strong style={{ color: "var(--ce-text)" }}>{patientId}</strong>
          </span>
          <span className="truncate max-w-[18rem]">{modelLabel}</span>
          <span
            className="rounded-full px-2 py-0.5 text-[10px] font-medium"
            style={{
              background: "rgba(217, 45, 53, 0.08)",
              color: "var(--ce-brand)",
            }}
          >
            Research Release
          </span>
          {modelVersion && (
            <span className="font-mono text-[10px]">{modelVersion}</span>
          )}
        </div>

        <div className="flex items-center gap-2">
          {!presentationMode && (
            <Link to="/" className="ce-btn">
              Studio
            </Link>
          )}
          <button
            type="button"
            className={presentationMode ? "ce-btn-primary ce-btn" : "ce-btn"}
            onClick={() => setPresentationMode(!presentationMode)}
          >
            {presentationMode ? "Exit Demo" : "Demo Mode"}
          </button>
          <button
            type="button"
            className="ce-btn"
            aria-label="Refresh"
            onClick={refresh}
          >
            <RefreshCw size={14} />
          </button>
          <button
            type="button"
            className="ce-btn"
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

      <nav className="ce-nav" aria-label="Clinical Experience scenes">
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
            {item.en}
          </button>
        ))}
      </nav>

      <main className="ce-main">{children}</main>

      <footer className="ce-footer">
        <div className="flex flex-wrap items-center gap-3">
          <span className="inline-flex items-center gap-2">
            <span
              className={`ce-dot ${connected && packageReady ? "ce-dot-ok" : "ce-dot-err"}`}
            />
            {connected && packageReady
              ? "Model connected"
              : "Model unavailable"}
          </span>
          <span>
            Observation day{" "}
            {currentVisit ? Math.round(currentVisit.day) : "—"}
          </span>
          <span>
            Forecast anchor{" "}
            {forecast ? Math.round(forecast.start_day) : "—"}
          </span>
        </div>
        <div className="flex flex-wrap gap-3">
          <span>Synthetic Patient</span>
          <span>Research Use Only</span>
          <span>Modeling Disease. Simulating the Future.</span>
        </div>
      </footer>
    </div>
  )
}

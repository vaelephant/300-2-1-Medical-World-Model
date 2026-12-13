import {
  Maximize2,
  Pause,
  Play,
  Redo2,
  SkipBack,
  SkipForward,
} from "lucide-react"

import { useClinical } from "../ClinicalContext"
import { presentationConfig } from "../presentation/presentation-config"
import { SCENE_META } from "../types"

export default function PresentationController() {
  const {
    presentationMode,
    setPresentationMode,
    hideChrome,
    setHideChrome,
    autoPlay,
    setAutoPlay,
    playing,
    setPlaying,
    speed,
    setSpeed,
    scene,
    nextScene,
    prevScene,
    resetAll,
  } = useClinical()

  if (!presentationMode || hideChrome) return null

  const meta = SCENE_META.find((s) => s.id === scene)
  const order = presentationConfig.sceneOrder
  const idx = order.indexOf(scene)
  const totalMs = order.reduce(
    (a, id) => a + presentationConfig.sceneDurationsMs[id],
    0,
  )
  const elapsed =
    order
      .slice(0, idx)
      .reduce((a, id) => a + presentationConfig.sceneDurationsMs[id], 0) +
    (playing || autoPlay ? 0 : 0)
  const pct = ((idx + 0.5) / order.length) * 100

  async function toggleFullscreen() {
    if (!document.fullscreenElement) {
      await document.documentElement.requestFullscreen()
    } else {
      await document.exitFullscreen()
    }
  }

  return (
    <div className="ce-pres" role="toolbar" aria-label="Presentation controls">
      <div style={{ display: "flex", gap: 4 }}>
        <button type="button" className="ce-btn ce-btn-icon" onClick={prevScene}>
          <SkipBack size={14} />
        </button>
        <button
          type="button"
          className="ce-btn ce-btn-icon"
          style={{
            background: "var(--ce-medical-red)",
            borderColor: "var(--ce-medical-red)",
            color: "#fff",
          }}
          onClick={() => {
            setAutoPlay(!autoPlay)
            setPlaying(!autoPlay)
          }}
        >
          {autoPlay || playing ? <Pause size={14} /> : <Play size={14} />}
        </button>
        <button type="button" className="ce-btn ce-btn-icon" onClick={nextScene}>
          <SkipForward size={14} />
        </button>
        <button
          type="button"
          className="ce-btn ce-btn-icon"
          onClick={() => {
            resetAll()
            setAutoPlay(true)
            setPlaying(true)
          }}
        >
          <Redo2 size={14} />
        </button>
      </div>

      <div className="ce-mono" style={{ display: "flex", gap: 8, alignItems: "center" }}>
        <span style={{ color: "var(--ce-medical-red)", fontWeight: 600 }}>
          {meta?.index ?? "—"} / 05
        </span>
        <span>{meta?.en}</span>
        <div
          style={{
            width: 160,
            height: 6,
            background: "var(--ce-surface)",
            border: "1px solid var(--ce-outline-v)",
            borderRadius: 999,
            overflow: "hidden",
          }}
        >
          <div
            style={{
              height: "100%",
              width: `${pct}%`,
              background: "var(--ce-medical-red)",
            }}
          />
        </div>
        <span style={{ color: "var(--ce-variant)" }}>
          {(elapsed / 1000).toFixed(0).padStart(2, "0")}s / {(totalMs / 1000).toFixed(0)}s
        </span>
      </div>

      <select
        className="ce-select"
        style={{ width: 64, marginTop: 0, fontSize: 11 }}
        value={speed}
        onChange={(e) => setSpeed(Number(e.target.value) as 0.5 | 1 | 2)}
        aria-label="Playback speed"
      >
        <option value={0.5}>0.5×</option>
        <option value={1}>1×</option>
        <option value={2}>2×</option>
      </select>

      <button
        type="button"
        className="ce-btn ce-btn-icon"
        onClick={() => void toggleFullscreen()}
      >
        <Maximize2 size={14} />
      </button>
      <button
        type="button"
        className="ce-btn"
        onClick={() => setHideChrome(true)}
        title="Hide controls for clean recording"
      >
        Hide UI
      </button>
      <button
        type="button"
        className="ce-btn"
        onClick={() => {
          setAutoPlay(false)
          setPresentationMode(false)
        }}
      >
        Exit
      </button>
    </div>
  )
}

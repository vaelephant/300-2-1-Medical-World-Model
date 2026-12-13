import { useEffect, useMemo } from "react"

import { useClinical } from "../ClinicalContext"
import LatentStateMatrix from "../components/LatentStateMatrix"
import { projectStates } from "../lib/pca"
import { FEATURE_LABELS, FEATURE_UNITS } from "../types"

export default function DiseaseEvolution() {
  const {
    visits,
    latents,
    startIndex,
    forecast,
    feature,
    setFeature,
    playhead,
    setPlayhead,
    playing,
    setPlaying,
    currentVisit,
  } = useClinical()

  const histLatents = latents.slice(0, startIndex + 1)
  const futureLatents = forecast?.predictions.map((p) => p.latent) ?? []
  const allStates = useMemo(
    () => [...histLatents, ...futureLatents],
    [histLatents, futureLatents],
  )

  // Fit PCA once on full path — never per frame
  const projection = useMemo(() => projectStates(allStates), [allStates])

  const maxFrame = Math.max(0, allStates.length - 1)
  const frame = Math.min(playhead, maxFrame)

  useEffect(() => {
    if (!playing) return
    if (playhead >= maxFrame) setPlaying(false)
  }, [playing, playhead, maxFrame, setPlaying])

  const pts = projection?.points ?? []
  const minX = pts.length ? Math.min(...pts.map((p) => p.x)) : 0
  const maxX = pts.length ? Math.max(...pts.map((p) => p.x)) : 1
  const minY = pts.length ? Math.min(...pts.map((p) => p.y)) : 0
  const maxY = pts.length ? Math.max(...pts.map((p) => p.y)) : 1
  const scale = Math.min(
    520 / Math.max(maxX - minX, 1e-9),
    280 / Math.max(maxY - minY, 1e-9),
  )
  const x = (v: number) => 300 + (v - (minX + maxX) / 2) * scale
  const y = (v: number) => 170 - (v - (minY + maxY) / 2) * scale

  const histCount = histLatents.length
  const histPts = pts.slice(0, histCount)
  const futPts = pts.slice(histCount)
  const activeLatent = allStates[frame] ?? null
  const activeFeatures =
    frame < histCount
      ? visits[frame]?.features
      : forecast?.predictions[frame - histCount]?.features

  const transfer =
    frame > 0 && allStates[frame] && allStates[frame - 1]
      ? Math.sqrt(
          allStates[frame].reduce(
            (s, v, i) => s + (v - allStates[frame - 1][i]) ** 2,
            0,
          ),
        )
      : 0

  return (
    <div className="ce-journey">
      <div className="ce-title-row">
        <div>
          <h1>Understanding Disease Through Dynamics.</h1>
          <p className="zh">理解疾病状态随时间的演化。</p>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <span className="ce-badge">MOCK · PCA ON 128-D LATENTS</span>
          <button
            type="button"
            className="ce-btn"
            onClick={() => {
              setPlayhead(0)
              setPlaying(true)
            }}
          >
            Play Trajectory
          </button>
        </div>
      </div>

      <div
        className="ce-grid"
        style={{ gridTemplateColumns: "minmax(0, 1.6fr) minmax(0, 1fr)" }}
      >
        <section className="ce-panel">
          <header className="ce-panel-head">
            <div>
              <h2>Patient State Space</h2>
              <p className="sub">
                Fixed PCA basis · Historical gray · Future medical red
              </p>
            </div>
            <span className="ce-mono" style={{ color: "var(--ce-variant)" }}>
              Explained{" "}
              {projection
                ? `${((projection.variance[0] + projection.variance[1]) * 100).toFixed(1)}%`
                : "—"}
            </span>
          </header>

          <svg
            viewBox="0 0 600 340"
            className="w-full"
            style={{ maxHeight: 360 }}
            role="img"
            aria-label="Disease evolution PCA trajectory"
          >
            {[40, 100, 160, 220, 280].map((v) => (
              <line
                key={v}
                x1="40"
                x2="560"
                y1={v}
                y2={v}
                stroke="#E5E5E5"
              />
            ))}
            {histPts.length > 1 && (
              <polyline
                points={histPts.map((p) => `${x(p.x)},${y(p.y)}`).join(" ")}
                fill="none"
                stroke="#A1A1AA"
                strokeWidth="2"
              />
            )}
            {futPts.length > 0 && histPts.length > 0 && (
              <polyline
                points={[histPts[histPts.length - 1], ...futPts]
                  .slice(0, Math.max(0, frame - histCount + 2))
                  .map((p) => `${x(p.x)},${y(p.y)}`)
                  .join(" ")}
                fill="none"
                stroke="#D92D35"
                strokeWidth="2.4"
              />
            )}
            {pts.map((p, i) => {
              if (i > frame) return null
              const isFut = i >= histCount
              const active = i === frame
              return (
                <circle
                  key={i}
                  cx={x(p.x)}
                  cy={y(p.y)}
                  r={active ? 7 : 3.5}
                  fill={isFut || active ? "#D92D35" : "#A1A1AA"}
                  stroke={active ? "#FFEDEB" : undefined}
                  strokeWidth={active ? 3 : 0}
                />
              )
            })}
            <text x="560" y="330" textAnchor="end" fontSize="11" fill="#707070">
              PC1 · {projection ? (projection.variance[0] * 100).toFixed(1) : "—"}%
            </text>
            <text x="40" y="18" fontSize="11" fill="#707070">
              PC2 · {projection ? (projection.variance[1] * 100).toFixed(1) : "—"}%
            </text>
          </svg>

          <input
            type="range"
            min={0}
            max={maxFrame}
            value={frame}
            onChange={(e) => {
              setPlaying(false)
              setPlayhead(Number(e.target.value))
            }}
            style={{ width: "100%" }}
            aria-label="Trajectory scrubber"
          />
        </section>

        <section className="ce-panel">
          <header className="ce-panel-head">
            <div>
              <h2>Scientific Inspector</h2>
              <p className="sub">
                Frame {frame + 1}/{maxFrame + 1} · Day{" "}
                {frame < histCount
                  ? Math.round(visits[frame]?.day ?? 0)
                  : Math.round(
                      forecast?.predictions[frame - histCount]?.day ?? 0,
                    )}
              </p>
            </div>
          </header>

          <div className="ce-context-grid">
            <div className="cell">
              <span className="k">State Transfer ‖Δz‖₂</span>
              <span className="v ce-mono-md">{transfer.toFixed(3)}</span>
            </div>
            <div className="cell">
              <span className="k">Anchor t₀</span>
              <span className="v ce-mono-md">
                Day {currentVisit ? Math.round(currentVisit.day) : "—"}
              </span>
            </div>
          </div>

          <div className="ce-obs-grid" style={{ marginTop: 8 }}>
            {(["afp", "alt", "albumin", "tbil"] as const).map((key) => (
              <button
                key={key}
                type="button"
                className="ce-obs-card"
                data-active={feature === key}
                onClick={() => setFeature(key)}
              >
                <div>
                  <span className="name">{FEATURE_LABELS[key]}</span>
                  <span className="val">
                    {activeFeatures?.[key] != null
                      ? Number(activeFeatures[key]).toFixed(1)
                      : "—"}
                    <span className="unit">{FEATURE_UNITS[key]}</span>
                  </span>
                </div>
              </button>
            ))}
          </div>

          <LatentStateMatrix values={activeLatent} />
        </section>
      </div>
    </div>
  )
}

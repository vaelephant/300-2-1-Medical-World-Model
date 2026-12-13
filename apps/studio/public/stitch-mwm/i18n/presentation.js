/**
 * TSD · MWM 1.0 — Auto Presentation Mode
 * One click starts; scenes advance automatically (no mouse needed).
 * Timing: 10 + 15 + 20 + 25 + 10 = 80s
 */
;(function () {
  const STORAGE = "mwm-ce-presentation"
  const SCENES = [
    {
      id: "journey",
      index: "01",
      path: "../01-patient-journey/PatientJourney.html",
      durationMs: 10_000,
      labelKey: "pres.journey",
      labelFallback: "Patient Journey (10s)",
    },
    {
      id: "evolution",
      index: "02",
      path: "../02-disease-evolution/DiseaseEvolution.html",
      durationMs: 15_000,
      labelKey: "pres.evolution",
      labelFallback: "Disease Evolution (15s)",
    },
    {
      id: "prediction",
      index: "03",
      path: "../03-future-prediction/FuturePrediction.html",
      durationMs: 20_000,
      labelKey: "pres.prediction",
      labelFallback: "Future Prediction (20s)",
    },
    {
      id: "simulation",
      index: "04",
      path: "../04-treatment-simulation/TreatmentSimulation.html",
      durationMs: 25_000,
      labelKey: "pres.simulation",
      labelFallback: "Treatment Simulation (25s)",
    },
    {
      id: "update",
      index: "05",
      path: "../05-digital-twin-update/DigitalTwinUpdate.html",
      durationMs: 10_000,
      labelKey: "pres.update",
      labelFallback: "Digital Twin Update (10s)",
    },
  ]

  const TOTAL_MS = SCENES.reduce((s, x) => s + x.durationMs, 0)

  function detectSceneIndex() {
    const href = location.pathname
    const i = SCENES.findIndex((s) => href.includes(s.id.replace(/-/g, "")) || href.includes(s.path.split("/").pop().replace(".html", "")))
    // More reliable path checks:
    if (href.includes("01-patient-journey")) return 0
    if (href.includes("02-disease-evolution")) return 1
    if (href.includes("03-future-prediction")) return 2
    if (href.includes("04-treatment-simulation")) return 3
    if (href.includes("05-digital-twin-update")) return 4
    return Math.max(0, i)
  }

  function loadState() {
    try {
      return JSON.parse(sessionStorage.getItem(STORAGE) || "null") || {
        active: false,
        playing: false,
        sceneIndex: detectSceneIndex(),
        sceneStartedAt: 0,
        elapsedBeforeScene: 0,
      }
    } catch {
      return {
        active: false,
        playing: false,
        sceneIndex: detectSceneIndex(),
        sceneStartedAt: 0,
        elapsedBeforeScene: 0,
      }
    }
  }

  function saveState(state) {
    sessionStorage.setItem(STORAGE, JSON.stringify(state))
  }

  let state = loadState()
  let raf = 0
  let advanceTimer = 0
  const sceneIndex = detectSceneIndex()

  function fmt(ms) {
    const s = Math.max(0, Math.floor(ms / 1000))
    const m = Math.floor(s / 60)
    const r = s % 60
    return `${String(m).padStart(2, "0")}:${String(r).padStart(2, "0")}`
  }

  function elapsedBefore(index) {
    return SCENES.slice(0, index).reduce((s, x) => s + x.durationMs, 0)
  }

  function sceneElapsed() {
    if (!state.playing || !state.sceneStartedAt) return 0
    return Math.min(
      SCENES[sceneIndex].durationMs,
      Date.now() - state.sceneStartedAt,
    )
  }

  function totalElapsed() {
    return elapsedBefore(sceneIndex) + sceneElapsed()
  }

  function labelFor(scene) {
    const t = window.MWM_I18N && window.MWM_I18N.t
    const mode =
      (window.MWM_I18N && window.MWM_I18N.getMode && window.MWM_I18N.getMode()) ||
      "bilingual"
    if (t) {
      const v = t(scene.labelKey, mode === "bilingual" ? "en" : mode)
      if (v) return v
    }
    return scene.labelFallback
  }

  function updateUI() {
    const controller = document.getElementById("presentation-controller")
    const btn = document.getElementById("btn-presentation")
    if (!controller) return

    controller.hidden = !state.active
    if (btn) btn.classList.toggle("border-medical-red", state.active)

    const scene = SCENES[sceneIndex]
    const idxEl = controller.querySelector("[data-pres-index]")
    const labelEl = controller.querySelector("[data-pres-label]")
    const fillEl = controller.querySelector("[data-pres-fill]")
    const timeEl = controller.querySelector("[data-pres-time]")
    const playIcon = document.querySelector("#pres-play-btn span")

    if (idxEl) idxEl.textContent = `${scene.index} / 05`
    if (labelEl) labelEl.textContent = labelFor(scene)
    const te = totalElapsed()
    const pct = Math.min(100, (te / TOTAL_MS) * 100)
    if (fillEl) fillEl.style.width = `${pct}%`
    if (timeEl) timeEl.textContent = `${fmt(te)} / ${fmt(TOTAL_MS)}`
    if (playIcon) playIcon.textContent = state.playing ? "pause" : "play_arrow"
  }

  function clearTimers() {
    if (raf) cancelAnimationFrame(raf)
    raf = 0
    if (advanceTimer) clearTimeout(advanceTimer)
    advanceTimer = 0
  }

  function goTo(index, { restartSceneClock = true } = {}) {
    clearTimers()
    const next = ((index % SCENES.length) + SCENES.length) % SCENES.length
    state.sceneIndex = next
    state.elapsedBeforeScene = elapsedBefore(next)
    if (restartSceneClock) state.sceneStartedAt = Date.now()
    saveState(state)
    if (next === sceneIndex) {
      updateUI()
      scheduleAdvance()
      return
    }
    location.href = SCENES[next].path
  }

  function scheduleAdvance() {
    clearTimers()
    if (!state.active || !state.playing) {
      updateUI()
      return
    }

    const tick = () => {
      updateUI()
      if (state.active && state.playing) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)

    const remaining = Math.max(
      0,
      SCENES[sceneIndex].durationMs - sceneElapsed(),
    )
    advanceTimer = setTimeout(() => {
      if (!state.active || !state.playing) return
      // After last scene, loop to start for continuous demo
      goTo(sceneIndex + 1)
    }, remaining)
  }

  function startPresentation({ fromBeginning = false } = {}) {
    state.active = true
    state.playing = true
    if (fromBeginning) {
      state.sceneIndex = 0
      state.elapsedBeforeScene = 0
      state.sceneStartedAt = Date.now()
      saveState(state)
      if (sceneIndex !== 0) {
        location.href = SCENES[0].path
        return
      }
    } else {
      state.sceneIndex = sceneIndex
      state.elapsedBeforeScene = elapsedBefore(sceneIndex)
      state.sceneStartedAt = Date.now()
      saveState(state)
    }
    updateUI()
    scheduleAdvance()
    // Prefer fullscreen for hands-free recording (ignore if blocked)
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {})
    }
  }

  function stopPresentation() {
    clearTimers()
    state.active = false
    state.playing = false
    state.sceneStartedAt = 0
    saveState(state)
    updateUI()
    if (document.fullscreenElement) {
      document.exitFullscreen?.().catch(() => {})
    }
  }

  function togglePresentationMode() {
    if (state.active) stopPresentation()
    else startPresentation({ fromBeginning: true })
  }

  function togglePresPlay() {
    if (!state.active) {
      startPresentation({ fromBeginning: false })
      return
    }
    if (state.playing) {
      // pause: freeze elapsed into sceneStartedAt offset
      const elapsed = sceneElapsed()
      state.playing = false
      state.sceneStartedAt = Date.now() - elapsed
      clearTimers()
      saveState(state)
      updateUI()
    } else {
      state.playing = true
      const frozen = Math.max(0, Date.now() - state.sceneStartedAt)
      state.sceneStartedAt = Date.now() - Math.min(frozen, SCENES[sceneIndex].durationMs)
      saveState(state)
      scheduleAdvance()
    }
  }

  function nextScene() {
    if (!state.active) {
      state.active = true
      state.playing = true
    }
    goTo(sceneIndex + 1)
  }

  function prevScene() {
    if (!state.active) {
      state.active = true
      state.playing = true
    }
    goTo(sceneIndex - 1)
  }

  function restartPres() {
    startPresentation({ fromBeginning: true })
  }

  function toggleFullscreen() {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {})
    } else {
      document.exitFullscreen?.().catch(() => {})
    }
  }

  function patchControllerMarkup() {
    const controller = document.getElementById("presentation-controller")
    if (!controller) return
    // Normalize progress / labels for JS updates
    const mono = controller.querySelector(".font-mono.tabular-nums, .flex.items-center.gap-gutter-sm.font-mono")
    if (mono && !mono.querySelector("[data-pres-index]")) {
      mono.innerHTML = `
        <span class="text-medical-red font-medium" data-pres-index>01 / 05</span>
        <span class="text-light-on-surface" data-pres-label>Patient Journey (10s)</span>
        <div class="w-40 h-1.5 bg-light-surface rounded-full overflow-hidden border border-light-outline-variant">
          <div class="h-full bg-medical-red" data-pres-fill style="width:0%"></div>
        </div>
        <span class="text-light-on-surface-variant" data-pres-time>00:00 / 01:20</span>
      `
    }
  }

  function boot() {
    patchControllerMarkup()

    // Expose globals expected by inline onclick handlers
    window.togglePresentationMode = togglePresentationMode
    window.togglePresPlay = togglePresPlay
    window.nextScene = nextScene
    window.prevScene = prevScene
    window.restartPres = restartPres
    window.toggleFullscreen = toggleFullscreen

    // Resume autoplay after scene navigation
    if (state.active) {
      state.sceneIndex = sceneIndex
      if (!state.sceneStartedAt || state.playing) {
        state.sceneStartedAt = Date.now()
      }
      state.elapsedBeforeScene = elapsedBefore(sceneIndex)
      saveState(state)
      updateUI()
      if (state.playing) scheduleAdvance()
    } else {
      updateUI()
    }

    // Keyboard: Space play/pause, Esc exit, ← → scene
    document.addEventListener("keydown", (e) => {
      if (e.target && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return
      if (e.key === "Escape" && state.active) {
        e.preventDefault()
        stopPresentation()
      } else if (e.key === " " && state.active) {
        e.preventDefault()
        togglePresPlay()
      } else if (e.key === "ArrowRight" && state.active) {
        e.preventDefault()
        nextScene()
      } else if (e.key === "ArrowLeft" && state.active) {
        e.preventDefault()
        prevScene()
      }
    })
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot)
  } else {
    boot()
  }
})()

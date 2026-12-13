/**
 * TSD · MWM 1.0 — Dynamic chart reveal for large SVG curves
 * Draws strokes left→right, fades bands, then runs scene-specific playback.
 */
;(function () {
  const RED = "#D92D35"
  const GRAY = "#A1A1AA"

  function isLargeChart(svg) {
    if (!svg || svg.closest("[data-mwm-no-animate]")) return false
    const vb = (svg.getAttribute("viewBox") || "").trim().split(/[\s,]+/)
    const vw = parseFloat(vb[2] || "0")
    const vh = parseFloat(vb[3] || "0")
    if (vw >= 280 && vh >= 120) return true
    const w = svg.width?.baseVal?.value || svg.clientWidth || 0
    const h = svg.height?.baseVal?.value || svg.clientHeight || 0
    return w >= 240 && h >= 120
  }

  function strokeLen(el) {
    try {
      if (typeof el.getTotalLength === "function") return el.getTotalLength()
    } catch (_) {}
    return 800
  }

  function easeOutCubic(t) {
    return 1 - Math.pow(1 - t, 3)
  }

  function animateStroke(el, { duration = 1400, delay = 0 } = {}) {
    return new Promise((resolve) => {
      const len = Math.max(1, strokeLen(el))
      el.style.transition = "none"
      el.style.strokeDasharray = `${len}`
      el.style.strokeDashoffset = `${len}`
      // force layout
      void el.getBoundingClientRect()
      const start = performance.now() + delay
      function frame(now) {
        if (now < start) {
          requestAnimationFrame(frame)
          return
        }
        const t = Math.min(1, (now - start) / duration)
        el.style.strokeDashoffset = `${len * (1 - easeOutCubic(t))}`
        if (t < 1) requestAnimationFrame(frame)
        else {
          el.style.strokeDasharray = ""
          el.style.strokeDashoffset = ""
          resolve()
        }
      }
      requestAnimationFrame(frame)
    })
  }

  function animateOpacity(el, { from = 0, to = 1, duration = 700, delay = 0 } = {}) {
    return new Promise((resolve) => {
      const startOp = from
      el.style.opacity = String(startOp)
      const start = performance.now() + delay
      function frame(now) {
        if (now < start) {
          requestAnimationFrame(frame)
          return
        }
        const t = Math.min(1, (now - start) / duration)
        el.style.opacity = String(startOp + (to - startOp) * easeOutCubic(t))
        if (t < 1) requestAnimationFrame(frame)
        else resolve()
      }
      requestAnimationFrame(frame)
    })
  }

  function rankStroke(el) {
    const stroke = (el.getAttribute("stroke") || "").toLowerCase()
    const id = (el.id || "").toLowerCase()
    if (id.includes("hist") || stroke === GRAY.toLowerCase() || stroke === "#a1a1aa") return 0
    if (stroke === RED.toLowerCase() || stroke === "#d92d35" || id.includes("pred")) return 1
    if (stroke === "#64748b") return 2
    if (stroke === "#527d83") return 3
    return 1
  }

  function collectTargets(svg) {
    const strokes = [
      ...svg.querySelectorAll("path[stroke], polyline[stroke], line[stroke]"),
    ].filter((el) => {
      const sw = parseFloat(el.getAttribute("stroke-width") || "1")
      const stroke = el.getAttribute("stroke") || ""
      // skip gridlines / axes
      if (stroke === "#E5E5E5" || stroke === "#e5e5e5") return false
      if (sw < 1.2 && !el.id) return false
      // skip pure axis hairlines
      if (el.tagName === "line" && (stroke === "#A3A3A3" || stroke === "#171717") && sw <= 1.2) {
        // keep t0 markers with dasharray on prediction charts
        return !!el.getAttribute("stroke-dasharray")
      }
      return true
    })

    const fills = [
      ...svg.querySelectorAll("polygon[fill], path[fill]:not([fill='none'])"),
    ].filter((el) => {
      const fill = el.getAttribute("fill") || ""
      return fill === RED || fill === "#D92D35" || fill === "#d92d35"
    })

    const dots = [...svg.querySelectorAll("circle")].filter((c) => {
      const r = parseFloat(c.getAttribute("r") || "0")
      return r >= 3 && r <= 10
    })

    return { strokes, fills, dots }
  }

  async function animateSvg(svg, { baseDuration = 1600 } = {}) {
    if (svg.dataset.mwmAnimated === "1") return
    svg.dataset.mwmAnimated = "1"

    const { strokes, fills, dots } = collectTargets(svg)
    strokes.sort((a, b) => rankStroke(a) - rankStroke(b))

    fills.forEach((el) => {
      el.dataset.mwmFillOpacity = el.getAttribute("fill-opacity") || el.style.fillOpacity || "0.12"
      el.setAttribute("fill-opacity", "0")
    })
    dots.forEach((el) => {
      el.style.opacity = "0"
    })

    const tasks = []
    strokes.forEach((el, i) => {
      const rank = rankStroke(el)
      const delay = rank * 380 + i * 40
      const duration = baseDuration * (rank === 0 ? 0.85 : 1)
      tasks.push(animateStroke(el, { duration, delay }))
    })

    // bands fade after first future stroke starts
    fills.forEach((el, i) => {
      const target = parseFloat(el.dataset.mwmFillOpacity || "0.12")
      tasks.push(
        new Promise((resolve) => {
          setTimeout(() => {
            const start = performance.now()
            const dur = 900
            function frame(now) {
              const t = Math.min(1, (now - start) / dur)
              el.setAttribute("fill-opacity", String(target * easeOutCubic(t)))
              if (t < 1) requestAnimationFrame(frame)
              else resolve()
            }
            requestAnimationFrame(frame)
          }, baseDuration * 0.45 + i * 120)
        }),
      )
    })

    dots.forEach((el, i) => {
      tasks.push(animateOpacity(el, { from: 0, to: 1, duration: 350, delay: 500 + i * 90 }))
    })

    await Promise.all(tasks)
  }

  async function animatePageCharts() {
    const svgs = [...document.querySelectorAll("main svg, section svg")].filter(isLargeChart)
    // Prefer hero charts first (wider viewBoxes)
    svgs.sort((a, b) => {
      const va = parseFloat((a.getAttribute("viewBox") || "0 0 0 0").split(/[\s,]+/)[2] || 0)
      const vb = parseFloat((b.getAttribute("viewBox") || "0 0 0 0").split(/[\s,]+/)[2] || 0)
      return vb - va
    })

    // Reset so revisiting scene can replay
    svgs.forEach((svg) => {
      delete svg.dataset.mwmAnimated
    })

    for (const svg of svgs.slice(0, 4)) {
      // animate top charts in parallel groups of 1–2 for clarity
      await animateSvg(svg, { baseDuration: 1500 })
    }
    // remaining large charts in parallel
    await Promise.all(
      svgs.slice(4).map((svg) => animateSvg(svg, { baseDuration: 1100 })),
    )
  }

  function runSceneHooks() {
    const path = location.pathname

    if (path.includes("02-disease-evolution")) {
      // Auto-play PCA scrubber trajectory from the start
      setTimeout(() => {
        const scrubber = document.getElementById("ode-scrubber")
        if (scrubber && typeof scrubToStep === "function") {
          scrubber.value = "0"
          scrubToStep(0)
        }
        if (typeof togglePlayback === "function") {
          const label = document.getElementById("play-label")
          if (label && /play/i.test(label.textContent || "")) togglePlayback()
        }
      }, 1600)
    }

    if (path.includes("05-digital-twin-update")) {
      setTimeout(() => {
        if (typeof revealNextObservation === "function") revealNextObservation()
      }, 3500)
      setTimeout(() => {
        if (typeof revealNextObservation === "function") revealNextObservation()
      }, 7000)
    }

    if (path.includes("01-patient-journey")) {
      // Soft-draw sparklines after main content settles
      const sparks = [...document.querySelectorAll('.ce-obs-card svg, button svg[width="72"], section svg[width="72"]')]
      // also stitch cards
      document.querySelectorAll('svg[viewBox="0 0 72 28"]').forEach((svg) => {
        const pl = svg.querySelector("polyline")
        if (pl) animateStroke(pl, { duration: 900, delay: 200 })
      })
      void sparks
    }
  }

  let running = false
  async function playCharts() {
    if (running) return
    running = true
    try {
      await animatePageCharts()
      runSceneHooks()
    } finally {
      running = false
    }
  }

  window.MWM_CHART_ANIMATE = { play: playCharts }

  function boot() {
    // Always animate on load (presentation or normal browse)
    requestAnimationFrame(() => {
      setTimeout(playCharts, 120)
    })
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot)
  } else {
    boot()
  }
})()

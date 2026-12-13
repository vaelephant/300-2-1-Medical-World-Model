/**
 * Dual-shell chrome: Clinical CIS ≠ Demo presentation.
 * Clinical: HIS workstation (sider + task nav + labs/imaging).
 * Demo: original Stitch header + numbered stage nav.
 */
;(function () {
  const WORKSPACE_KEY = "mwm-ce-workspace"
  const PRES_KEY = "mwm-ce-presentation"
  const CHART_HREF = "../01-patient-journey/PatientJourney.html"
  const UPDATE_HREF = "../05-digital-twin-update/DigitalTwinUpdate.html"
  const PRED_HREF = "../03-future-prediction/FuturePrediction.html"
  const SIM_HREF = "../04-treatment-simulation/TreatmentSimulation.html"

  const SCENE_META = {
    journey: {
      title: "病历资料",
      sub: "病程摘要 · 检验 / 影像资料",
    },
    evolution: {
      title: "病历 · 病程摘要",
      sub: "标志物与治疗节点的纵向变化（已并入病历）",
    },
    prediction: {
      title: "病情预测",
      sub: "从随访钻入 · 关键指标区间与风险分层",
    },
    simulation: {
      title: "方案对照",
      sub: "从随访钻入 · 多情景假设推演 · 非治疗推荐",
    },
    update: {
      title: "随访工作台 · 全病程闭环",
      sub: "演化摘要 · 预测对照 · 检验入模 · 下一步",
    },
    labs: {
      title: "检验报告",
      sub: "病历资料 · LIS 已审核结果",
    },
    imaging: {
      title: "影像检查",
      sub: "病历资料 · PACS / 报告",
    },
  }

  // Primary clinical IA: 随访 | 预测 | 方案对照 | 病历
  // 检验/影像 are chart secondaries (?cis=labs|imaging), not top-level tabs.
  const CLINICAL_NAV = [
    {
      id: "update",
      label: "随访",
      href: UPDATE_HREF,
      match: ["update"],
      cis: null,
    },
    {
      id: "prediction",
      label: "预测",
      href: PRED_HREF,
      match: ["prediction"],
      cis: null,
    },
    {
      id: "simulation",
      label: "方案对照",
      href: SIM_HREF,
      match: ["simulation"],
      cis: null,
    },
    {
      id: "chart",
      label: "病历",
      href: CHART_HREF,
      match: ["journey", "evolution"],
      cisSecondary: ["labs", "imaging"],
      cis: null,
    },
  ]

  function dataApi() {
    return window.MWM_CIS_DATA
  }

  function currentPatient() {
    const api = dataApi()
    if (!api) {
      return {
        id: "zhang",
        name: "张建国",
        sex: "男",
        age: 58,
        tag: "随访",
        time: "09:20",
        opNo: "OP-2024-08419",
        ipNo: "ZY-2024-11903",
        mrn: "PT-HCC-0419",
        dept: "肝胆外科门诊",
        attending: "李明华",
        allergy: "青霉素",
        diagnosis: "肝细胞癌 C22.0",
        stage: "BCLC B · CNLC IIa",
        childPugh: "A5",
        ecog: "1",
        etiology: "HBV · HBeAg(-)",
        meds: "恩替卡韦 0.5mg qd",
        lastTx: "TACE 2025-09-02",
        visitType: "随访",
        visitDate: "2025-12-14",
        insurance: "职工",
        summary: "",
        kpi: {
          afp: "184.2",
          afpS: "ng/mL",
          pivka: "412.0",
          pivkaS: "mAU/mL",
          liver: "38.4 / 19.6",
          span: "24 月",
          spanS: "",
          complete: "96.4%",
        },
        visits: [],
        labsCurrent: [],
        labOrders: [],
        imaging: [],
      }
    }
    return api.getPatient()
  }

  function detectScene() {
    const href = location.pathname
    if (href.includes("01-patient-journey")) return "journey"
    if (href.includes("02-disease-evolution")) return "evolution"
    if (href.includes("03-future-prediction")) return "prediction"
    if (href.includes("04-treatment-simulation")) return "simulation"
    if (href.includes("05-digital-twin-update")) return "update"
    return document.getElementById("app-shell")?.dataset.scene || "journey"
  }

  function detectCisView() {
    const cis = new URLSearchParams(location.search).get("cis")
    if (cis === "labs" || cis === "imaging") return cis
    return null
  }

  function flagLabel(flag, name) {
    if (flag === "high") return "↑超参考"
    if (flag === "warn") {
      if (name && /血小板|PLT/i.test(name)) return "↓偏低"
      return "↑临界"
    }
    if (name && /DNA/i.test(name)) return "未检出"
    if (name && /阴性|阳性/.test(String(name))) return "见结果"
    return "正常"
  }

  function esc(s) {
    return String(s ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
  }

  function isPresentationActive() {
    try {
      const s = JSON.parse(sessionStorage.getItem(PRES_KEY) || "null")
      return !!(s && s.active)
    } catch {
      return false
    }
  }

  function preferredWorkspace() {
    const fromUrl = new URLSearchParams(location.search).get("ws")
    if (fromUrl === "demo" || fromUrl === "clinical") {
      localStorage.setItem(WORKSPACE_KEY, fromUrl)
      return fromUrl
    }
    const stored = localStorage.getItem(WORKSPACE_KEY)
    if (stored === "demo" || stored === "clinical") return stored
    return "clinical"
  }

  function applyWorkspace(mode) {
    const shell = document.getElementById("app-shell")
    if (!shell) return
    shell.dataset.workspace = mode
    document.querySelectorAll("[data-mwm-mode-btn]").forEach((btn) => {
      const target = btn.getAttribute("data-mwm-mode-btn")
      btn.dataset.active = String(target === mode)
    })
    const c = document.getElementById("btn-ws-clinical")
    const d = document.getElementById("btn-ws-demo")
    if (c) c.dataset.active = String(mode === "clinical")
    if (d) d.dataset.active = String(mode === "demo")
  }

  function setWorkspaceMode(mode) {
    if (mode !== "clinical" && mode !== "demo") return
    localStorage.setItem(WORKSPACE_KEY, mode)
    applyWorkspace(mode)
  }

  function syncWorkspaceWithPresentation() {
    if (isPresentationActive()) applyWorkspace("demo")
    else applyWorkspace(preferredWorkspace())
  }

  function markDemoChrome() {
    const header = document.querySelector("#app-shell > header")
    const nav = document.querySelector(
      "#app-shell > nav[aria-label='Primary application stages']",
    )
    if (header) header.classList.add("mwm-demo-chrome")
    if (nav) nav.classList.add("mwm-demo-chrome")

    if (header && !header.querySelector("[data-mwm-to-clinical]")) {
      const actions = header.querySelectorAll(":scope > div")[1]
      if (actions) {
        const btn = document.createElement("button")
        btn.type = "button"
        btn.className = "mwm-btn"
        btn.setAttribute("data-mwm-to-clinical", "1")
        btn.textContent = "进入临床工作台"
        btn.onclick = () => setWorkspaceMode("clinical")
        actions.insertBefore(btn, actions.firstChild)
      }
    }

    header?.querySelectorAll(".mwm-clinical-only").forEach((el) => {
      el.classList.add("mwm-demo-chrome-hide-clinical")
    })
    nav?.querySelectorAll(".mwm-clinical-only").forEach((el) => {
      el.classList.add("mwm-demo-chrome-hide-clinical")
    })
  }

  function shortDx(diagnosis) {
    return (diagnosis || "").replace(/\s*[A-Z]\d[\d.A-Z]*.*$/, "").trim() || diagnosis
  }

  function patientCardHTML(p, activeId) {
    return `<button type="button" class="mwm-cis-patient${p.id === activeId ? " is-active" : ""}" data-mwm-patient="${esc(p.id)}">
      <span class="line1">
        <span class="qno">${esc(String(p.queue ?? "—").padStart(2, "0"))}</span>
        <b>${esc(p.name)}</b>
        <span class="tag">${esc(p.tag)}</span>
      </span>
      <span class="line2">${esc(p.sex)} ${esc(p.age)}岁 · ${esc(shortDx(p.diagnosis))}</span>
      <span class="line3">${esc(p.time)} · ${esc(p.opNo)}</span>
    </button>`
  }

  function patientListHTML() {
    const api = dataApi()
    const list = (api ? api.listPatients() : [])
      .slice()
      .sort((a, b) => (a.queue || 0) - (b.queue || 0))
    const activeId = api ? api.getPatientId() : "zhang"
    return list.map((p) => patientCardHTML(p, activeId)).join("")
  }

  function clinicalChromeHTML(scene, cisView) {
    const navItems = CLINICAL_NAV.map((item) => {
      let active = false
      if (cisView) {
        active =
          item.cis === cisView ||
          (Array.isArray(item.cisSecondary) && item.cisSecondary.includes(cisView))
      } else {
        active = !item.cis && item.match.includes(scene)
      }
      return `<a href="${item.href}" class="mwm-cis-tab${active ? " is-active" : ""}"${active ? ' aria-current="page"' : ""}>${item.label}</a>`
    }).join("")

    const p = currentPatient()
    const now = new Date()
    const clock = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")} ${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`

    return `
    <div class="mwm-clinical-chrome" data-mwm-clinical-chrome>
      <aside class="mwm-cis-sider" aria-label="门诊患者列表">
        <div class="mwm-cis-sider-brand">
          <div class="name">DR.SeeK 临床工作站</div>
          <div class="sub">××市第二医院</div>
        </div>
        <div class="mwm-cis-sider-sec">今日随访 · 肝胆外科</div>
        <div class="mwm-cis-patient-list" data-mwm-patient-list>${patientListHTML()}</div>
      </aside>

      <header class="mwm-cis-top">
        <div class="mwm-cis-top-left" data-mwm-cis-top-left>
          <span class="sys">全病程随访系统</span>
          <span class="sep">|</span>
          <span>肝胆外科</span>
          <span class="sep">|</span>
          <span>当前患者 <b data-mwm-cur-name>${esc(p.name)}</b></span>
          <span class="sep">|</span>
          <span class="mono" data-mwm-cur-op>${esc(p.opNo)}</span>
        </div>
        <div class="mwm-cis-top-right">
          <span class="mono" data-mwm-clock>${clock}</span>
          <span class="sep">|</span>
          <span>李明华 主治医师</span>
        </div>
      </header>

      <nav class="mwm-cis-nav" aria-label="临床功能">
        <div class="mwm-cis-tabs">${navItems}</div>
        <div class="mwm-cis-nav-meta">
          <span>工作区：今日随访</span>
          <span class="sep">·</span>
          <span>数据来源 HIS / LIS / PACS</span>
        </div>
      </nav>
    </div>`
  }

  function chartBarHTML(p) {
    return `
    <div class="mwm-chart-bar" aria-label="患者病历头" data-mwm-chart-bar>
      <div class="row">
        <span class="kv"><span class="k">门诊号</span><span class="v">${esc(p.opNo)}</span></span>
        <span class="sep">|</span>
        <span class="kv"><span class="k">住院号</span><span class="v">${esc(p.ipNo)}</span></span>
        <span class="sep">|</span>
        <span class="kv"><span class="k">病历号</span><span class="v">${esc(p.mrn)}</span></span>
        <span class="sep">|</span>
        <span class="kv"><span class="k">姓名</span><span class="v">${esc(p.name)}</span></span>
        <span class="sep">|</span>
        <span class="kv"><span class="k">性别/年龄</span><span class="v">${esc(p.sex)} · ${esc(p.age)}岁</span></span>
        <span class="sep">|</span>
        <span class="kv"><span class="k">科室</span><span class="v">${esc(p.dept)}</span></span>
        <span class="sep">|</span>
        <span class="kv"><span class="k">主治</span><span class="v">${esc(p.attending)}</span></span>
        <span class="tag warn">过敏：${esc(p.allergy)}</span>
      </div>
      <div class="row">
        <span class="kv"><span class="k">主诊</span><span class="v">${esc(p.diagnosis)}</span></span>
        <span class="sep">|</span>
        <span class="kv"><span class="k">分期</span><span class="v">${esc(p.stage)}</span></span>
        <span class="sep">|</span>
        <span class="kv"><span class="k">Child-Pugh</span><span class="v">${esc(p.childPugh)}</span></span>
        <span class="sep">|</span>
        <span class="kv"><span class="k">ECOG</span><span class="v">${esc(p.ecog)}</span></span>
        <span class="sep">|</span>
        <span class="kv"><span class="k">病因</span><span class="v">${esc(p.etiology)}</span></span>
        <span class="sep">|</span>
        <span class="kv"><span class="k">用药</span><span class="v">${esc(p.meds)}</span></span>
        <span class="sep">|</span>
        <span class="kv"><span class="k">末次治疗</span><span class="v">${esc(p.lastTx)}</span></span>
        <span class="sep">|</span>
        <span class="kv"><span class="k">本次</span><span class="v">${esc(p.visitType)} ${esc(p.visitDate)}</span></span>
        <span class="tag">医保：${esc(p.insurance)}</span>
        <span class="tag">LIS 已同步</span>
      </div>
    </div>`
  }

  function bindPatientSwitch(root) {
    root.querySelectorAll("[data-mwm-patient]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-mwm-patient")
        const api = dataApi()
        if (!api || !id) return
        if (api.getPatientId() === id) return
        api.setPatientId(id)
        refreshPatientUI()
      })
    })
  }

  function injectClinicalChrome(scene, cisView) {
    if (document.querySelector("[data-mwm-clinical-chrome]")) return
    const shell = document.getElementById("app-shell")
    if (!shell) return
    shell.insertAdjacentHTML("afterbegin", clinicalChromeHTML(scene, cisView))

    shell.querySelectorAll("[data-mwm-mode-btn]").forEach((btn) => {
      btn.addEventListener("click", () => {
        setWorkspaceMode(btn.getAttribute("data-mwm-mode-btn"))
      })
    })
    bindPatientSwitch(shell)
  }

  function injectChartBar() {
    const p = currentPatient()
    let bar = document.querySelector("[data-mwm-chart-bar], .mwm-chart-bar")
    if (!bar) {
      const nav =
        document.querySelector("[data-mwm-clinical-chrome] .mwm-cis-nav") ||
        document.querySelector("nav[aria-label='Primary application stages']")
      if (!nav) return
      nav.insertAdjacentHTML("afterend", chartBarHTML(p))
      bar = document.querySelector("[data-mwm-chart-bar], .mwm-chart-bar")
    } else {
      bar.outerHTML = chartBarHTML(p)
      bar = document.querySelector("[data-mwm-chart-bar], .mwm-chart-bar")
    }
    if (bar) {
      bar.classList.add("mwm-clinical-chrome")
      const cisNav = document.querySelector("[data-mwm-clinical-chrome] .mwm-cis-nav")
      if (cisNav && bar.previousElementSibling !== cisNav) {
        cisNav.insertAdjacentElement("afterend", bar)
      }
    }
  }

  function patchTitles(scene, cisView) {
    const meta = SCENE_META[cisView || scene]
    if (!meta) return
    const titleRow = document.querySelector("main .mwm-scene-title")
    if (!titleRow) return

    titleRow.querySelectorAll("h1, p").forEach((el) => {
      if (
        el.hasAttribute("data-mwm-clinical-title") ||
        el.hasAttribute("data-mwm-clinical-sub") ||
        el.classList.contains("mwm-clinical-only")
      ) {
        return
      }
      el.classList.add("mwm-demo-only")
    })

    let ch = titleRow.querySelector("[data-mwm-clinical-title]")
    let cp = titleRow.querySelector("[data-mwm-clinical-sub]")
    if (!ch) {
      ch = document.createElement("h1")
      ch.className = "font-headline text-light-on-surface mwm-clinical-only"
      ch.setAttribute("data-mwm-clinical-title", "1")
      titleRow.insertBefore(ch, titleRow.firstChild)
    }
    if (!cp) {
      cp = document.createElement("p")
      cp.className = "font-cjk text-light-on-surface-variant mwm-clinical-only"
      cp.setAttribute("data-mwm-clinical-sub", "1")
      titleRow.insertBefore(cp, ch.nextSibling)
    }
    ch.textContent = meta.title
    cp.textContent = meta.sub
  }

  function markDemoPanels(scene) {
    if (scene === "update") return
    const main = document.querySelector("main")
    if (!main) return
    main.querySelectorAll(":scope > .grid").forEach((g) => {
      g.classList.add("mwm-scene-body")
    })
  }

  function labRowsHTML(rows) {
    return (rows || [])
      .map((r) => {
        const [name, val, unit, ref, flag, delta] = r
        const d = delta != null ? delta : "—"
        return `<tr data-flag="${esc(flag)}"><td>${esc(name)}</td><td class="num val">${esc(val)}</td><td>${esc(unit)}</td><td>${esc(ref)}</td><td><span class="mwm-flag" data-flag="${esc(flag)}">${esc(flagLabel(flag, name))}</span></td><td class="num">${esc(d)}</td></tr>`
      })
      .join("")
  }

  function visitRowsHTML(visits) {
    return (visits || [])
      .map(
        (v) =>
          `<tr><td>${esc(v[0])}</td><td>${esc(v[1])}</td><td>${esc(v[2])}</td><td>${esc(v[3])}</td></tr>`,
      )
      .join("")
  }

  function sparklineSVG(values) {
    const nums = (values || []).map(Number).filter((n) => !Number.isNaN(n))
    if (nums.length < 2) return '<span class="mwm-spark-empty">—</span>'
    const w = 240
    const h = 40
    const min = Math.min(...nums)
    const max = Math.max(...nums)
    // Pad range so tiny moves don't stretch into a fake diagonal
    const pad = Math.max((max - min) * 0.25, Math.abs(max) * 0.04, 1.5)
    const lo = min - pad
    const hi = max + pad
    const span = hi - lo || 1
    const coords = nums.map((v, i) => {
      const x = (i / (nums.length - 1)) * (w - 10) + 5
      const y = h - 6 - ((v - lo) / span) * (h - 12)
      return [x, y]
    })
    const pts = coords.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ")
    const dots = coords
      .map(
        ([x, y], i) =>
          `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${i === 0 || i === coords.length - 1 ? 2.2 : 1.6}" fill="#d92d35"/>`,
      )
      .join("")
    const range = `${r1Label(min)}–${r1Label(max)}`
    return `<span class="mwm-spark-wrap"><svg class="mwm-spark" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" aria-hidden="true"><polyline fill="none" stroke="#d92d35" stroke-width="1.7" stroke-linejoin="round" points="${pts}"/>${dots}</svg><span class="rng">${esc(range)}</span></span>`
  }

  function r1Label(n) {
    const v = Math.round(Number(n) * 10) / 10
    return Number.isInteger(v) ? String(v) : v.toFixed(1)
  }

  function parsePiBand(raw) {
    if (!raw || raw === "—") return null
    const m = String(raw).match(/(-?[\d.]+)\s*[–-]\s*(-?[\d.]+)/)
    if (!m) return null
    return [Number(m[1]), Number(m[2])]
  }

  /** Clinical forecast chart with 80/95% PI bands from getForecast rows. */
  function forecastChartSVG(fc) {
    const rows = (fc?.rows || []).filter((r) => r && r.afp != null)
    if (rows.length < 2) return '<div class="mwm-viz-empty">暂无预测轨迹</div>'

    const means = rows.map((r) => Number(r.afp))
    const bands80 = rows.map((r) => parsePiBand(r.pi80))
    const bands95 = rows.map((r) => parsePiBand(r.pi95))
    const allVals = [...means]
    bands80.forEach((b) => b && allVals.push(b[0], b[1]))
    bands95.forEach((b) => b && allVals.push(b[0], b[1]))
    const min = Math.min(...allVals)
    const max = Math.max(...allVals)
    const pad = Math.max((max - min) * 0.12, Math.abs(max) * 0.05, 8)
    const lo = Math.max(0, min - pad)
    const hi = max + pad
    const span = hi - lo || 1

    const W = 720
    const H = 220
    const L = 48
    const R = 16
    const T = 18
    const B = 28
    const plotW = W - L - R
    const plotH = H - T - B
    const n = rows.length
    const xAt = (i) => L + (n === 1 ? plotW / 2 : (i / (n - 1)) * plotW)
    const yAt = (v) => T + plotH - ((v - lo) / span) * plotH

    const originIdx = 0
    const meanPts = means
      .map((v, i) => `${xAt(i).toFixed(1)},${yAt(v).toFixed(1)}`)
      .join(" ")

    function bandPoly(bands) {
      const top = []
      const bot = []
      bands.forEach((b, i) => {
        if (!b) return
        top.push(`${xAt(i).toFixed(1)},${yAt(b[1]).toFixed(1)}`)
        bot.push(`${xAt(i).toFixed(1)},${yAt(b[0]).toFixed(1)}`)
      })
      if (top.length < 2) return ""
      return [...top, ...bot.reverse()].join(" ")
    }

    const poly95 = bandPoly(bands95)
    const poly80 = bandPoly(bands80)
    const ticks = [hi, (hi + lo) / 2, lo]
    const grid = ticks
      .map((v) => {
        const y = yAt(v)
        return `<line x1="${L}" y1="${y.toFixed(1)}" x2="${W - R}" y2="${y.toFixed(1)}" stroke="#E5E5E5"/><text x="${L - 6}" y="${(y + 3).toFixed(1)}" text-anchor="end" fill="#707070" font-family="Source Code Pro,monospace" font-size="10">${r1Label(v)}</text>`
      })
      .join("")

    const xLabels = rows
      .map((r, i) => {
        const fill = i === 0 ? "#171717" : "#930016"
        const wt = i === 0 || String(r.t).includes("90") ? ' font-weight="600"' : ""
        return `<text x="${xAt(i).toFixed(1)}" y="${H - 8}" text-anchor="middle" fill="${fill}" font-family="Source Code Pro,monospace" font-size="10"${wt}>${esc(r.t.replace("t₀ 实测", "t₀"))}</text>`
      })
      .join("")

    const dots = means
      .map((v, i) => {
        const fill = i === 0 ? "#d92d35" : "#fff"
        const r = i === 0 ? 5 : 3.2
        return `<circle cx="${xAt(i).toFixed(1)}" cy="${yAt(v).toFixed(1)}" r="${r}" fill="${fill}" stroke="#d92d35" stroke-width="2"/>`
      })
      .join("")

    const ox = xAt(originIdx)
    const futureBg = `<rect x="${ox.toFixed(1)}" y="${T}" width="${(W - R - ox).toFixed(1)}" height="${plotH}" fill="#FAFAFA"/>`
    const originLine = `<line x1="${ox.toFixed(1)}" y1="${T}" x2="${ox.toFixed(1)}" y2="${T + plotH}" stroke="#171717" stroke-width="1.2" stroke-dasharray="4 3"/><text x="${(ox + 6).toFixed(1)}" y="${T + 12}" fill="#d92d35" font-family="Source Code Pro,monospace" font-size="10" font-weight="600">ORIGIN · ${esc(fc?.origin || "t₀")}</text>`

    return `<svg class="mwm-viz-svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid meet" aria-label="AFP 预测区间图">
      ${futureBg}
      ${grid}
      ${poly95 ? `<polygon points="${poly95}" fill="#D92D35" fill-opacity="0.08"/>` : ""}
      ${poly80 ? `<polygon points="${poly80}" fill="#D92D35" fill-opacity="0.16"/>` : ""}
      ${originLine}
      <polyline points="${meanPts}" fill="none" stroke="#D92D35" stroke-width="2.4" stroke-linejoin="round"/>
      ${dots}
      ${xLabels}
    </svg>`
  }

  /** Scenario overlay chart for compare mode (A/B/C AFP trajectories). */
  function scenarioChartSVG(sc) {
    const rows = sc?.rows || []
    const defs = sc?.defs || []
    if (rows.length < 2) return '<div class="mwm-viz-empty">暂无情景轨迹</div>'

    const series = [
      { key: "a", color: "#D92D35", name: defs[0]?.name || "A" },
      { key: "b", color: "#64748B", name: defs[1]?.name || "B" },
      { key: "c", color: "#527D83", name: defs[2]?.name || "C" },
    ]
    const allVals = []
    rows.forEach((r) => {
      series.forEach((s) => allVals.push(Number(r[s.key])))
    })
    const min = Math.min(...allVals)
    const max = Math.max(...allVals)
    const pad = Math.max((max - min) * 0.15, Math.abs(max) * 0.05, 6)
    const lo = Math.max(0, min - pad)
    const hi = max + pad
    const span = hi - lo || 1

    const W = 720
    const H = 210
    const L = 48
    const R = 56
    const T = 18
    const B = 28
    const plotW = W - L - R
    const plotH = H - T - B
    const n = rows.length
    const xAt = (i) => L + (n === 1 ? plotW / 2 : (i / (n - 1)) * plotW)
    const yAt = (v) => T + plotH - ((v - lo) / span) * plotH

    const ticks = [hi, (hi + lo) / 2, lo]
    const grid = ticks
      .map((v) => {
        const y = yAt(v)
        return `<line x1="${L}" y1="${y.toFixed(1)}" x2="${W - R}" y2="${y.toFixed(1)}" stroke="#E5E5E5"/><text x="${L - 6}" y="${(y + 3).toFixed(1)}" text-anchor="end" fill="#707070" font-family="Source Code Pro,monospace" font-size="10">${r1Label(v)}</text>`
      })
      .join("")

    const ox = xAt(0)
    const futureBg = `<rect x="${ox.toFixed(1)}" y="${T}" width="${(W - R - ox).toFixed(1)}" height="${plotH}" fill="#FAFAFA"/>`
    const originLine = `<line x1="${ox.toFixed(1)}" y1="${T}" x2="${ox.toFixed(1)}" y2="${T + plotH}" stroke="#171717" stroke-width="1.2" stroke-dasharray="4 3"/><text x="${(ox + 6).toFixed(1)}" y="${T + 12}" fill="#171717" font-family="Source Code Pro,monospace" font-size="10" font-weight="600">SHARED t₀</text>`

    const lines = series
      .map((s) => {
        const pts = rows
          .map((r, i) => `${xAt(i).toFixed(1)},${yAt(Number(r[s.key])).toFixed(1)}`)
          .join(" ")
        const end = rows[rows.length - 1]
        const ex = xAt(rows.length - 1)
        const ey = yAt(Number(end[s.key]))
        const label = defs.find((d) => d.id?.toLowerCase() === s.key)?.id || s.key.toUpperCase()
        return `<polyline points="${pts}" fill="none" stroke="${s.color}" stroke-width="2.4" stroke-linejoin="round"/>
          <circle cx="${ex.toFixed(1)}" cy="${ey.toFixed(1)}" r="4" fill="${s.color}"/>
          <text x="${(ex - 6).toFixed(1)}" y="${(ey - 8).toFixed(1)}" text-anchor="end" fill="${s.color}" font-family="Source Code Pro,monospace" font-size="10" font-weight="600">${esc(label)}: ${r1Label(end[s.key])}</text>`
      })
      .join("")

    const xLabels = rows
      .map((r, i) => {
        const fill = i === 0 ? "#171717" : "#707070"
        const wt = i === 0 ? ' font-weight="600"' : ""
        return `<text x="${xAt(i).toFixed(1)}" y="${H - 8}" text-anchor="middle" fill="${fill}" font-family="Source Code Pro,monospace" font-size="10"${wt}>${esc(r.t)}</text>`
      })
      .join("")

    const originDot = `<circle cx="${ox.toFixed(1)}" cy="${yAt(Number(rows[0].a)).toFixed(1)}" r="5" fill="#D92D35" stroke="#fff" stroke-width="1.5"/>`

    return `<svg class="mwm-viz-svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid meet" aria-label="方案情景 AFP 对照图">
      ${futureBg}
      ${grid}
      ${originLine}
      ${lines}
      ${originDot}
      ${xLabels}
    </svg>`
  }

  function workspaceHTML(scene) {
    const p = currentPatient()
    const k = p.kpi || {}

    if (scene === "journey") {
      const labId = (p.labOrders && p.labOrders[0] && p.labOrders[0].id) || "LIS"
      const imgN = (p.imaging && p.imaging.length) || 0
      return `
      <div class="mwm-clinical-only mwm-clinical-workspace" data-mwm-clinical-workspace>
        <div class="mwm-drill-back">
          <a href="${UPDATE_HREF}">← 返回随访工作台</a>
          <span class="hint">病历为资料层 · 检验 / 影像在此打开</span>
        </div>
        <div class="mwm-chart-docs">
          <a class="mwm-doc-chip" href="${CHART_HREF}?cis=labs">检验报告 · LIS</a>
          <a class="mwm-doc-chip" href="${CHART_HREF}?cis=imaging">影像检查 · PACS（${imgN}）</a>
          <a class="mwm-doc-chip" href="${UPDATE_HREF}">回到随访闭环</a>
        </div>
        <div class="mwm-kpi-strip">
          <div class="mwm-kpi" data-tone="alert"><span class="k">AFP</span><span class="v">${esc(k.afp)}</span><span class="s">${esc(k.afpS)}</span></div>
          <div class="mwm-kpi" data-tone="alert"><span class="k">PIVKA-II</span><span class="v">${esc(k.pivka)}</span><span class="s">${esc(k.pivkaS)}</span></div>
          <div class="mwm-kpi"><span class="k">白蛋白 / TBil</span><span class="v">${esc(k.liver)}</span><span class="s">Child-Pugh ${esc(p.childPugh)}</span></div>
          <div class="mwm-kpi"><span class="k">病程跨度</span><span class="v">${esc(k.span)}</span><span class="s">${esc(k.spanS)}</span></div>
          <div class="mwm-kpi"><span class="k">数据完整度</span><span class="v">${esc(k.complete)}</span><span class="s">检验 / 影像</span></div>
          <div class="mwm-kpi"><span class="k">就诊类型</span><span class="v">${esc(p.visitType)}</span><span class="s">${esc(p.visitDate)}</span></div>
        </div>
        <div class="grid grid-cols-12 gap-2 flex-1 min-h-0">
          <section class="col-span-4 mwm-dense-panel">
            <header><h2>就诊 / 治疗时间线</h2><span class="sub">HIS 摘要 · 演化节点</span></header>
            <table class="mwm-mini-table">
              <thead><tr><th>日期</th><th>类型</th><th>摘要</th><th>关键结果</th></tr></thead>
              <tbody>${visitRowsHTML(p.visits)}</tbody>
            </table>
          </section>
          <section class="col-span-5 mwm-dense-panel">
            <header><h2>当前检验</h2><span class="sub">${esc(labId)}</span></header>
            <table class="mwm-lab-table">
              <thead><tr><th>项目</th><th class="num">结果</th><th>单位</th><th>参考</th><th>状态</th><th>较前次</th></tr></thead>
              <tbody>${labRowsHTML(p.labsCurrent)}</tbody>
            </table>
            <p style="font-size:10px;margin:6px 0 0"><a href="${CHART_HREF}?cis=labs" style="color:#d92d35;text-decoration:none">打开完整检验报告 →</a>
              · <a href="${CHART_HREF}?cis=imaging" style="color:#d92d35;text-decoration:none">影像资料 →</a></p>
          </section>
          <section class="col-span-3 flex flex-col gap-2">
            <div class="mwm-dense-panel">
              <header><h2>临床摘要</h2><span class="sub">当前</span></header>
              <div class="mwm-conclude">
                <div class="item"><span class="label">诊断</span><span class="body">${esc(p.diagnosis)} · ${esc(p.stage)}</span></div>
                <div class="item"><span class="label">肝储备</span><span class="body">Child-Pugh ${esc(p.childPugh)} · ECOG ${esc(p.ecog)}</span></div>
                <div class="item"><span class="label">治疗史</span><span class="body">${esc(p.lastTx)}</span></div>
                <div class="item"><span class="label">摘要</span><span class="body">${esc(p.summary)}</span></div>
                <div class="item"><span class="label">下一步</span><span class="body">返回「随访」做预测对照与入模。</span></div>
              </div>
            </div>
            <div class="mwm-dense-panel flex-1">
              <header><h2>过敏 / 用药</h2><span class="sub">长期医嘱</span></header>
              <table class="mwm-mini-table">
                <tbody>
                  <tr><td>过敏</td><td>${esc(p.allergy)}</td></tr>
                  <tr><td>用药</td><td>${esc(p.meds)}</td></tr>
                  <tr><td>随访路径</td><td>${esc(p.visitType)} · ${esc(p.dept)}</td></tr>
                </tbody>
              </table>
            </div>
          </section>
        </div>
      </div>`
    }

    if (scene === "evolution") {
      return `
      <div class="mwm-clinical-only mwm-clinical-workspace" data-mwm-clinical-workspace>
        <div class="mwm-kpi-strip">
          <div class="mwm-kpi"><span class="k">患者</span><span class="v">${esc(p.name)}</span><span class="s">${esc(p.opNo)}</span></div>
          <div class="mwm-kpi" data-tone="alert"><span class="k">AFP</span><span class="v">${esc(k.afp)}</span><span class="s">${esc(k.afpS)}</span></div>
          <div class="mwm-kpi"><span class="k">病程跨度</span><span class="v">${esc(k.span)}</span><span class="s">${esc(k.spanS)}</span></div>
          <div class="mwm-kpi"><span class="k">肝储备</span><span class="v">${esc(p.childPugh)}</span><span class="s">ECOG ${esc(p.ecog)}</span></div>
          <div class="mwm-kpi"><span class="k">末次治疗</span><span class="v">${esc(p.lastTx)}</span><span class="s">—</span></div>
          <div class="mwm-kpi"><span class="k">入口</span><span class="v">病历</span><span class="s">演示「病程演化」已并入</span></div>
        </div>
        <div class="grid grid-cols-12 gap-2 flex-1 min-h-0">
          <section class="col-span-7 mwm-dense-panel">
            <header><h2>就诊节点</h2><span class="sub">HIS</span></header>
            <table class="mwm-mini-table">
              <thead><tr><th>日期</th><th>类型</th><th>摘要</th><th>关键结果</th></tr></thead>
              <tbody>${visitRowsHTML(p.visits)}</tbody>
            </table>
          </section>
          <section class="col-span-5 mwm-dense-panel">
            <header><h2>演化解读</h2><span class="sub">临床语言</span></header>
            <div class="mwm-conclude">
              <div class="item"><span class="label">摘要</span><span class="body">${esc(p.summary)}</span></div>
              <div class="item"><span class="label">建议</span><span class="body">打开「预测」或「检验 / 影像」核对最新结果。</span></div>
            </div>
          </section>
        </div>
      </div>`
    }

    if (scene === "prediction") {
      const api = dataApi()
      const fc = api?.getForecast ? api.getForecast(p.id) : null
      const rows = (fc?.rows || [])
        .map((r) => {
          const flag = r.flag ? ` data-flag="${esc(r.flag)}"` : ""
          const afpCls = r.flag === "high" ? "num val" : "num"
          return `<tr${flag}><td>${esc(r.t)}</td><td class="${afpCls}">${esc(r.afp)}</td><td class="num">${esc(r.pi80)}</td><td class="num">${esc(r.pi95)}</td><td class="num">${esc(r.pivka)}</td><td class="num">${esc(r.alb)}</td><td>${esc(r.tip)}</td></tr>`
        })
        .join("")
      const chart = forecastChartSVG(fc)
      const riskTone = fc?.risk?.includes("中") ? "alert" : "ok"
      return `
      <div class="mwm-clinical-only mwm-clinical-workspace" data-mwm-clinical-workspace>
        <div class="mwm-drill-back">
          <a href="${UPDATE_HREF}">← 返回随访工作台</a>
          <span class="hint">从随访闭环钻入 · 90 天关键指标区间</span>
        </div>
        <div class="mwm-kpi-strip">
          <div class="mwm-kpi" data-tone="alert"><span class="k">AFP 原点</span><span class="v">${esc(k.afp)}</span><span class="s">${esc(k.afpS)}</span></div>
          <div class="mwm-kpi" data-tone="alert"><span class="k">PIVKA 原点</span><span class="v">${esc(k.pivka)}</span><span class="s">${esc(k.pivkaS)}</span></div>
          <div class="mwm-kpi" data-tone="${riskTone}"><span class="k">90天进展</span><span class="v">${esc(fc?.progress90 || "—")}</span><span class="s">${esc(fc?.risk || "")}分层</span></div>
          <div class="mwm-kpi"><span class="k">预测步长</span><span class="v">${esc(fc?.horizon || "30d×5")}</span><span class="s">原点 ${esc(fc?.origin || "")}</span></div>
          <div class="mwm-kpi"><span class="k">校准</span><span class="v">${esc(fc?.method || "Conformal")}</span><span class="s">覆盖目标 90%</span></div>
          <div class="mwm-kpi"><span class="k">建议随访</span><span class="v">${esc(fc?.followup || "—")}</span><span class="s">${esc(fc?.followupNote || "")}</span></div>
        </div>
        <div class="grid grid-cols-12 gap-2 flex-1 min-h-0">
          <section class="col-span-7 mwm-dense-panel mwm-viz-band">
            <header>
              <div>
                <h2>AFP 预测轨迹 · ng/mL</h2>
                <span class="sub">${esc(p.name)} · 中位 + 80% / 95% 共形区间</span>
              </div>
              <div class="mwm-viz-legend">
                <span><i class="lg upd"></i>中位</span>
                <span><i class="lg band"></i>80% PI</span>
                <span><i class="lg band-wide"></i>95% PI</span>
              </div>
            </header>
            <div class="mwm-viz-host">${chart}</div>
          </section>
          <section class="col-span-5 flex flex-col gap-2">
            <div class="mwm-dense-panel">
              <header><h2>风险与处置</h2><span class="sub">辅助参考</span></header>
              <div class="mwm-alert-list" style="margin-bottom:8px">
                <div class="mwm-alert" data-level="${riskTone === "alert" ? "high" : "info"}"><span class="lvl">${esc(fc?.risk || "提示")}</span><span>${esc(fc?.narrative || "")}</span></div>
              </div>
              <div class="mwm-conclude">
                <div class="item"><span class="label">患者</span><span class="body">${esc(p.name)} · ${esc(p.stage)}</span></div>
                <div class="item"><span class="label">复诊</span><span class="body"><em>${esc(fc?.followup || "—")}</em> · ${esc(fc?.followupNote || "")}</span></div>
                <div class="item"><span class="label">下一步</span><span class="body"><a href="${SIM_HREF}" style="color:#d92d35;text-decoration:none">打开方案对照</a> · <a href="${UPDATE_HREF}" style="color:#d92d35;text-decoration:none">回随访入模</a></span></div>
                <div class="item"><span class="label">沟通</span><span class="body">向患者说明预测为区间估计，非确定性结果。</span></div>
              </div>
            </div>
            <div class="mwm-dense-panel flex-1">
              <header><h2>预测参数</h2><span class="sub">当前会话</span></header>
              <table class="mwm-mini-table">
                <tbody>
                  <tr><td>Horizon</td><td>${esc(fc?.horizon || "5 steps")}</td></tr>
                  <tr><td>Interval</td><td>30d</td></tr>
                  <tr><td>Method</td><td>${esc(fc?.method || "Conformal")}</td></tr>
                  <tr><td>Model</td><td>MWM-1.0 / v1.0.4-ODE</td></tr>
                  <tr><td>Child-Pugh</td><td>${esc(p.childPugh)} · ECOG ${esc(p.ecog)}</td></tr>
                </tbody>
              </table>
            </div>
          </section>
          <section class="col-span-12 mwm-dense-panel">
            <header><h2>关键指标预测表</h2><span class="sub">读数与区间 · 与上图同源</span></header>
            <table class="mwm-lab-table">
              <thead><tr><th>时点</th><th class="num">AFP 中位</th><th class="num">80% PI</th><th class="num">95% PI</th><th class="num">PIVKA</th><th class="num">Alb</th><th>提示</th></tr></thead>
              <tbody>${rows}</tbody>
            </table>
            <p style="font-size:10px;color:#707070;margin:6px 0 0">区间为共形预测带；辅助参考，非确定性结果。</p>
          </section>
        </div>
      </div>`
    }

    if (scene === "simulation") {
      const api = dataApi()
      const sc = api?.getScenarios ? api.getScenarios(p.id) : { mode: "stable" }
      const mode = sc.mode || "compare"

      if (mode === "stable" || mode === "workup") {
        const items = (mode === "workup" ? sc.checklist : sc.triggers) || []
        const listLabel = mode === "workup" ? "完成后再对照" : "进入对照的触发条件"
        const listHtml = items
          .map((t) => `<li>${esc(t)}</li>`)
          .join("")
        return `
      <div class="mwm-clinical-only mwm-clinical-workspace" data-mwm-clinical-workspace>
        <div class="mwm-drill-back">
          <a href="${UPDATE_HREF}">← 返回随访工作台</a>
          <span class="hint">${mode === "workup" ? "定性未完成 · 暂不做治疗分支对照" : "低危/稳定 · 暂不做治疗分支对照"}</span>
        </div>
        <div class="mwm-kpi-strip">
          <div class="mwm-kpi"><span class="k">患者</span><span class="v">${esc(p.name)}</span><span class="s">${esc(p.diagnosis)}</span></div>
          <div class="mwm-kpi"><span class="k">AFP</span><span class="v">${esc(k.afp)}</span><span class="s">${esc(sc.originLabel || "")}</span></div>
          <div class="mwm-kpi" data-tone="ok"><span class="k">分层</span><span class="v">${esc(sc.risk || "—")}</span><span class="s">${esc(p.stage)}</span></div>
          <div class="mwm-kpi"><span class="k">当前路径</span><span class="v">${esc(sc.currentPlan || (mode === "workup" ? "完善检查" : "标准随访"))}</span><span class="s">Child-Pugh ${esc(p.childPugh)}</span></div>
          <div class="mwm-kpi"><span class="k">对照状态</span><span class="v">暂缓</span><span class="s">非治疗决策节点</span></div>
          <div class="mwm-kpi"><span class="k">肝储备</span><span class="v">${esc(p.childPugh)}</span><span class="s">ECOG ${esc(p.ecog)}</span></div>
        </div>
        <div class="grid grid-cols-12 gap-2 flex-1 min-h-0">
          <section class="col-span-8 mwm-dense-panel">
            <header><h2>${esc(sc.title || "暂不开展方案对照")}</h2><span class="sub">${esc(p.name)}</span></header>
            <div class="mwm-sim-gate">
              <p class="lead">${esc(sc.verdict || "")}</p>
              <p class="rec">${esc(sc.recommend || "")}</p>
              <div class="gate-list">
                <div class="gate-hd">${esc(listLabel)}</div>
                <ul>${listHtml}</ul>
              </div>
              <div class="gate-actions">
                <a class="mwm-btn mwm-btn-primary" href="${UPDATE_HREF}">回到随访</a>
                <a class="mwm-btn" href="${PRED_HREF}">查看预测</a>
                <a class="mwm-btn" href="${CHART_HREF}?cis=imaging">影像资料</a>
                <a class="mwm-btn" href="${CHART_HREF}?cis=labs">检验报告</a>
              </div>
            </div>
          </section>
          <section class="col-span-4 mwm-dense-panel">
            <header><h2>说明</h2><span class="sub">临床逻辑</span></header>
            <div class="mwm-conclude">
              <div class="item"><span class="label">为何暂缓</span><span class="body">${esc(sc.discuss?.benefit || "")}</span></div>
              <div class="item"><span class="label">风险</span><span class="body">${esc(sc.discuss?.cost || "")}</span></div>
              <div class="item"><span class="label">底线</span><span class="body"><em>${esc(sc.discuss?.bottom || "非处方")}</em></span></div>
              <div class="item"><span class="label">摘要</span><span class="body">${esc(p.summary)}</span></div>
            </div>
          </section>
        </div>
      </div>`
      }

      const defs = sc?.defs || []
      const dA = defs[0] || { id: "A", name: "A", note: "" }
      const dB = defs[1] || { id: "B", name: "B", note: "" }
      const dC = defs[2] || { id: "C", name: "C", note: "" }
      const row90 = (sc?.rows || []).find((r) => r.t === "+90d")
      const dBA = row90 ? Math.round((row90.b - row90.a) * 10) / 10 : "—"
      const dCA = row90 ? Math.round((row90.c - row90.a) * 10) / 10 : "—"
      const simRows = (sc?.rows || [])
        .map((r) => {
          const ba = Math.round((r.b - r.a) * 10) / 10
          const ca = Math.round((r.c - r.a) * 10) / 10
          return `<tr><td>${esc(r.t)}</td><td class="num">${esc(r.a)}</td><td class="num">${esc(r.b)}</td><td class="num">${esc(r.c)}</td><td class="num">${esc(ba)}</td><td class="num">${esc(ca)}</td></tr>`
        })
        .join("")
      const defRows = defs
        .map((d) => `<tr><td>${esc(d.id)}</td><td>${esc(d.name)}</td><td>${esc(d.note)}</td></tr>`)
        .join("")
      const chart = scenarioChartSVG(sc)
      return `
      <div class="mwm-clinical-only mwm-clinical-workspace" data-mwm-clinical-workspace>
        <div class="mwm-drill-back">
          <a href="${UPDATE_HREF}">← 返回随访工作台</a>
          <span class="hint">治疗情景推演 · 仅供 MDT 讨论</span>
        </div>
        <div class="mwm-kpi-strip">
          <div class="mwm-kpi"><span class="k">共享原点</span><span class="v">t₀</span><span class="s">${esc(sc?.originLabel || `AFP ${k.afp}`)}</span></div>
          <div class="mwm-kpi"><span class="k">情景 ${esc(dA.id)}</span><span class="v">${esc(dA.name)}</span><span class="s">${esc(dA.note)}</span></div>
          <div class="mwm-kpi"><span class="k">情景 ${esc(dB.id)}</span><span class="v">${esc(dB.name)}</span><span class="s">${esc(dB.note)}</span></div>
          <div class="mwm-kpi"><span class="k">情景 ${esc(dC.id)}</span><span class="v">${esc(dC.name)}</span><span class="s">${esc(dC.note)}</span></div>
          <div class="mwm-kpi" data-tone="alert"><span class="k">Δ @90d</span><span class="v">B−A ${esc(dBA)}</span><span class="s">C−A ${esc(dCA)} · AFP</span></div>
          <div class="mwm-kpi"><span class="k">肝储备</span><span class="v">${esc(p.childPugh)}</span><span class="s">ECOG ${esc(p.ecog)}</span></div>
        </div>
        <div class="grid grid-cols-12 gap-2 flex-1 min-h-0">
          <section class="col-span-7 mwm-dense-panel mwm-viz-band">
            <header>
              <div>
                <h2>方案情景轨迹（AFP）</h2>
                <span class="sub">${esc(p.name)} · 同一状态分支</span>
              </div>
              <div class="mwm-viz-legend">
                <span><i class="lg upd"></i>${esc(dA.id)} ${esc(dA.name)}</span>
                <span><i class="lg slate"></i>${esc(dB.id)} ${esc(dB.name)}</span>
                <span><i class="lg teal"></i>${esc(dC.id)} ${esc(dC.name)}</span>
              </div>
            </header>
            <div class="mwm-viz-host">${chart}</div>
          </section>
          <section class="col-span-5 flex flex-col gap-2">
            <div class="mwm-dense-panel">
              <header><h2>情景定义</h2><span class="sub">假设条件</span></header>
              <table class="mwm-mini-table">
                <thead><tr><th>情景</th><th>干预</th><th>备注</th></tr></thead>
                <tbody>${defRows}</tbody>
              </table>
            </div>
            <div class="mwm-dense-panel flex-1">
              <header><h2>讨论要点</h2><span class="sub">MDT</span></header>
              <div class="mwm-conclude">
                <div class="item"><span class="label">收益</span><span class="body">${esc(sc?.discuss?.benefit || "")}</span></div>
                <div class="item"><span class="label">代价</span><span class="body">${esc(sc?.discuss?.cost || "")}</span></div>
                <div class="item"><span class="label">底线</span><span class="body"><em>${esc(sc?.discuss?.bottom || "非处方")}</em></span></div>
                <div class="item"><span class="label">下一步</span><span class="body"><a href="${PRED_HREF}" style="color:#d92d35;text-decoration:none">回看预测区间</a> · <a href="${UPDATE_HREF}" style="color:#d92d35;text-decoration:none">随访入模</a></span></div>
              </div>
            </div>
          </section>
          <section class="col-span-12 mwm-dense-panel">
            <header><h2>情景数值对照</h2><span class="sub">与上图同源</span></header>
            <table class="mwm-lab-table">
              <thead><tr><th>时点</th><th class="num">${esc(dA.id)} ${esc(dA.name)}</th><th class="num">${esc(dB.id)} ${esc(dB.name)}</th><th class="num">${esc(dC.id)} ${esc(dC.name)}</th><th class="num">B−A</th><th class="num">C−A</th></tr></thead>
              <tbody>${simRows}</tbody>
            </table>
            <p style="font-size:10px;color:#707070;margin:6px 0 0">${esc(sc?.disclaimer || "假设推演，不构成治疗推荐。")}</p>
          </section>
        </div>
      </div>`
    }

    return ""
  }

  function injectClinicalWorkspace(scene) {
    if (scene === "update") return
    const main = document.querySelector("main")
    if (!main) return
    const html = workspaceHTML(scene)
    if (!html) return

    const existing = document.querySelector("[data-mwm-clinical-workspace]")
    if (existing) {
      existing.outerHTML = html
    } else {
      const titleWrap = main.querySelector(".mwm-scene-title")?.parentElement
      if (titleWrap && titleWrap.parentElement === main) {
        titleWrap.insertAdjacentHTML("afterend", html)
        ;[...titleWrap.children].forEach((el) => {
          if (el.classList.contains("mwm-scene-title")) return
          el.classList.add("mwm-demo-only")
        })
      } else {
        main.insertAdjacentHTML("afterbegin", html)
      }
    }

    ;[...main.children].forEach((el) => {
      if (el.querySelector?.(".mwm-scene-title")) return
      if (el.hasAttribute("data-mwm-clinical-workspace")) return
      if (el.hasAttribute("data-mwm-cis-view")) return
      if (el.classList.contains("mwm-clinical-only")) return
      el.classList.add("mwm-demo-panel")
    })
  }

  function labsViewHTML(p, selectedId) {
    const orders = p.labOrders || []
    const sel = orders.find((o) => o.id === selectedId) || orders[0]
    const list = orders
      .map((o) => {
        const active = sel && o.id === sel.id
        return `<button type="button" class="mwm-cis-order${active ? " is-active" : ""}" data-mwm-lab-order="${esc(o.id)}">
          <span class="t1">${esc(o.title)}</span>
          <span class="t2">${esc(o.date)} · ${esc(o.status)}</span>
          <span class="t3 mono">${esc(o.id)}</span>
        </button>`
      })
      .join("")

    const items = (sel?.items || [])
      .map((r) => {
        const [name, val, unit, ref, flag] = r
        return `<tr data-flag="${esc(flag)}"><td>${esc(name)}</td><td class="num val">${esc(val)}</td><td>${esc(unit)}</td><td>${esc(ref)}</td><td><span class="mwm-flag" data-flag="${esc(flag)}">${esc(flagLabel(flag, name))}</span></td></tr>`
      })
      .join("")

    return `
    <div class="mwm-clinical-only mwm-cis-secondary" data-mwm-cis-view="labs">
      <div class="mwm-drill-back">
        <a href="${CHART_HREF}">← 病历资料</a>
        <a href="${UPDATE_HREF}">返回随访</a>
        <span class="hint">检验为病历二级 · 非一级导航</span>
      </div>
      <div class="mwm-cis-sec-layout">
        <aside class="mwm-cis-sec-list">
          <div class="mwm-cis-sec-list-hd">检验申请单 <span>${orders.length}</span></div>
          <div class="mwm-cis-order-list">${list || '<div class="empty">暂无检验</div>'}</div>
        </aside>
        <section class="mwm-cis-sec-detail mwm-dense-panel">
          ${
            sel
              ? `<header>
              <h2>检验报告</h2>
              <span class="sub">${esc(sel.id)} · ${esc(sel.dept)} · ${esc(sel.status)}</span>
            </header>
            <div class="mwm-lis-meta">
              <span>患者 ${esc(p.name)} · ${esc(p.sex)}/${esc(p.age)}岁</span>
              <span>门诊号 ${esc(p.opNo)}</span>
              <span>采样/报告 ${esc(sel.date)}</span>
              <span>${esc(sel.title)}</span>
            </div>
            <table class="mwm-lab-table">
              <thead><tr><th>项目</th><th class="num">结果</th><th>单位</th><th>参考区间</th><th>提示</th></tr></thead>
              <tbody>${items}</tbody>
            </table>
            <div class="mwm-lis-foot">
              <span>审核：检验科 · 已发布</span>
              <span>仅供临床参考 · 非正式打印件</span>
            </div>`
              : `<div class="empty">请选择检验单</div>`
          }
        </section>
      </div>
    </div>`
  }

  function imagingViewHTML(p, selectedId) {
    const studies = p.imaging || []
    const sel = studies.find((s) => s.id === selectedId) || studies[0]
    const list = studies
      .map((s) => {
        const active = sel && s.id === sel.id
        return `<button type="button" class="mwm-cis-order${active ? " is-active" : ""}" data-mwm-img-study="${esc(s.id)}">
          <span class="t1">${esc(s.modality)} · ${esc(s.body)}</span>
          <span class="t2">${esc(s.date)} · ${esc(s.status)}</span>
          <span class="t3 mono">${esc(s.accession)}</span>
        </button>`
      })
      .join("")

    const keys = (sel?.keyImages || [])
      .map(
        (k) =>
          `<div class="mwm-pacs-tile"><div class="frame">${esc(sel.modality)}</div><div class="cap">${esc(k.label)}</div><div class="note">${esc(k.note)}</div></div>`,
      )
      .join("")

    const measures = (sel?.measures || [])
      .map((m) => `<tr><td>${esc(m[0])}</td><td>${esc(m[1])}</td><td>${esc(m[2])}</td></tr>`)
      .join("")

    return `
    <div class="mwm-clinical-only mwm-cis-secondary" data-mwm-cis-view="imaging">
      <div class="mwm-drill-back">
        <a href="${CHART_HREF}">← 病历资料</a>
        <a href="${UPDATE_HREF}">返回随访</a>
        <span class="hint">影像为病历二级 · 非一级导航</span>
      </div>
      <div class="mwm-cis-sec-layout">
        <aside class="mwm-cis-sec-list">
          <div class="mwm-cis-sec-list-hd">检查列表 <span>${studies.length}</span></div>
          <div class="mwm-cis-order-list">${list || '<div class="empty">暂无影像</div>'}</div>
        </aside>
        <section class="mwm-cis-sec-detail">
          ${
            sel
              ? `<div class="mwm-pacs-grid">
              <div class="mwm-dense-panel mwm-pacs-viewer">
                <header><h2>关键图像</h2><span class="sub">${esc(sel.equipment)}</span></header>
                <div class="mwm-pacs-tiles">${keys || '<div class="empty">无关键图像（预约/未出片）</div>'}</div>
              </div>
              <div class="mwm-dense-panel">
                <header><h2>影像报告</h2><span class="sub">${esc(sel.accession)} · ${esc(sel.status)}</span></header>
                <div class="mwm-lis-meta">
                  <span>${esc(p.name)} · ${esc(p.sex)}/${esc(p.age)}岁</span>
                  <span>${esc(sel.modality)} ${esc(sel.body)}</span>
                  <span>${esc(sel.date)}</span>
                </div>
                <div class="mwm-report-block">
                  <div class="lab">影像所见</div>
                  <p>${esc(sel.findings)}</p>
                  <div class="lab">印象</div>
                  <p class="imp">${esc(sel.impression)}</p>
                </div>
                ${
                  measures
                    ? `<table class="mwm-mini-table" style="margin-top:8px"><thead><tr><th>测量</th><th>数值</th><th>备注</th></tr></thead><tbody>${measures}</tbody></table>`
                    : ""
                }
                <div class="mwm-lis-foot"><span>报告医师：影像科</span><span>PACS 演示数据</span></div>
              </div>
            </div>`
              : `<div class="empty">请选择检查</div>`
          }
        </section>
      </div>
    </div>`
  }

  function bindLabsView(root) {
    root.querySelectorAll("[data-mwm-lab-order]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-mwm-lab-order")
        renderCisView("labs", id)
      })
    })
  }

  function bindImagingView(root) {
    root.querySelectorAll("[data-mwm-img-study]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-mwm-img-study")
        renderCisView("imaging", id)
      })
    })
  }

  function renderCisView(cisView, selectedId) {
    const main = document.querySelector("main")
    if (!main) return
    const p = currentPatient()
    const html =
      cisView === "labs" ? labsViewHTML(p, selectedId) : imagingViewHTML(p, selectedId)

    let host = document.querySelector("[data-mwm-cis-view]")
    if (host) host.outerHTML = html
    else {
      const titleWrap = main.querySelector(".mwm-scene-title")?.parentElement
      if (titleWrap && titleWrap.parentElement === main) {
        titleWrap.insertAdjacentHTML("afterend", html)
      } else {
        main.insertAdjacentHTML("afterbegin", html)
      }
    }

    host = document.querySelector("[data-mwm-cis-view]")
    if (cisView === "labs") bindLabsView(host)
    else bindImagingView(host)

    // Hide chart workspace while secondary is open
    document.querySelectorAll("[data-mwm-clinical-workspace]").forEach((el) => {
      el.style.display = "none"
    })
    ;[...main.children].forEach((el) => {
      if (el.querySelector?.(".mwm-scene-title")) return
      if (el.hasAttribute("data-mwm-cis-view")) return
      if (el.hasAttribute("data-mwm-clinical-workspace")) return
      if (el.classList.contains("mwm-clinical-only")) return
      el.classList.add("mwm-demo-panel")
    })
  }

  function clearCisView() {
    document.querySelectorAll("[data-mwm-cis-view]").forEach((el) => el.remove())
    document.querySelectorAll("[data-mwm-clinical-workspace]").forEach((el) => {
      el.style.display = ""
    })
  }

  function refreshPatientUI() {
    const scene = detectScene()
    const cisView = detectCisView()
    const p = currentPatient()
    const shell = document.getElementById("app-shell")

    const list = document.querySelector("[data-mwm-patient-list]")
    if (list) {
      list.innerHTML = patientListHTML()
      bindPatientSwitch(list)
    }

    const nameEl = document.querySelector("[data-mwm-cur-name]")
    const opEl = document.querySelector("[data-mwm-cur-op]")
    if (nameEl) nameEl.textContent = p.name
    if (opEl) opEl.textContent = p.opNo

    injectChartBar()
    patchTitles(scene, cisView)

    if (cisView) {
      renderCisView(cisView)
    } else {
      clearCisView()
      injectClinicalWorkspace(scene)
    }

    if (shell) shell.dataset.patient = p.id
    window.dispatchEvent(
      new CustomEvent("mwm:patient-change", { detail: { id: p.id, patient: p } }),
    )
  }

  function patchFooter() {
    const footer = document.querySelector("#app-shell > footer")
    if (footer) footer.classList.add("mwm-demo-chrome")
    // Remove empty clinical footer leftover (text was deleted; bar still reserved 28px)
    document
      .querySelectorAll("[data-mwm-clinical-footer], footer.mwm-cis-footer")
      .forEach((el) => el.remove())
  }

  function boot() {
    const shell = document.getElementById("app-shell")
    if (!shell) return
    const scene = detectScene()
    const cisView = detectCisView()
    shell.dataset.scene = scene
    if (cisView) shell.dataset.cis = cisView
    if (!shell.dataset.workspace) shell.dataset.workspace = "clinical"
    shell.classList.add("overflow-hidden")

    markDemoChrome()
    injectClinicalChrome(scene, cisView)
    injectChartBar()
    patchTitles(scene, cisView)
    markDemoPanels(scene)

    if (cisView) {
      renderCisView(cisView)
    } else {
      injectClinicalWorkspace(scene)
    }

    patchFooter()
    syncWorkspaceWithPresentation()
    setInterval(syncWorkspaceWithPresentation, 800)

    const p = currentPatient()
    shell.dataset.patient = p.id

    window.setWorkspaceMode = setWorkspaceMode
    window.MWM_CLINICAL = {
      setWorkspaceMode,
      preferredWorkspace,
      syncWorkspaceWithPresentation,
      detectScene,
      detectCisView,
      refreshPatientUI,
      currentPatient,
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot)
  } else {
    boot()
  }
})()

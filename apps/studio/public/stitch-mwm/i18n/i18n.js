/**
 * TSD · MWM 1.0 — locale switcher (bilingual | en | zh)
 * Keeps Stitch layout; only toggles text visibility / content.
 */
;(function () {
  const STORAGE_KEY = "mwm-ce-locale"
  const MODES = ["bilingual", "en", "zh"]
  const strings = window.MWM_I18N_STRINGS || {}

  function getMode() {
    const raw = localStorage.getItem(STORAGE_KEY) || "bilingual"
    return MODES.includes(raw) ? raw : "bilingual"
  }

  function setMode(mode) {
    if (!MODES.includes(mode)) return
    localStorage.setItem(STORAGE_KEY, mode)
    apply(mode)
  }

  function t(key, mode, force) {
    const entry = strings[key]
    if (!entry) return null
    if (force === "en" || force === "zh") return entry[force] ?? entry.en
    if (mode === "zh") return entry.zh ?? entry.en
    return entry.en
  }

  function apply(mode) {
    document.documentElement.lang = mode === "zh" ? "zh-CN" : "en"
    document.documentElement.dataset.locale = mode

    document.querySelectorAll("[data-i18n-visible]").forEach((el) => {
      const allowed = (el.getAttribute("data-i18n-visible") || "")
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean)
      el.hidden = allowed.length > 0 && !allowed.includes(mode)
      if (el.hidden) el.setAttribute("aria-hidden", "true")
      else el.removeAttribute("aria-hidden")
    })

    document.querySelectorAll("[data-i18n]").forEach((el) => {
      if (el.hidden) return
      const key = el.getAttribute("data-i18n")
      const force = el.getAttribute("data-i18n-force")
      // bilingual: forced lang wins; else EN for unmarked, ZH only if force=zh
      let lang = force
      if (!lang) {
        if (mode === "bilingual") lang = "en"
        else lang = mode
      }
      // In bilingual mode, elements marked force=zh keep Chinese (subtitles / nav zh)
      if (mode === "bilingual" && force === "zh") lang = "zh"
      if (mode === "bilingual" && force === "en") lang = "en"
      // In pure modes, ignore force and use mode — except when element is mode-specific sibling
      if (mode !== "bilingual") {
        lang = mode
      }
      const value = t(key, mode, lang)
      if (value != null) el.textContent = value
    })

    document.querySelectorAll("[data-locale-btn]").forEach((btn) => {
      const active = btn.getAttribute("data-locale-btn") === mode
      btn.setAttribute("aria-pressed", active ? "true" : "false")
      btn.dataset.active = active ? "true" : "false"
    })
  }

  function injectStyles() {
    if (document.getElementById("mwm-i18n-style")) return
    const style = document.createElement("style")
    style.id = "mwm-i18n-style"
    /* Minimal text links — no border / no fill */
    style.textContent = `
      .mwm-i18n-minimal {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        flex-shrink: 0;
        height: 28px;
      }
      .mwm-i18n-minimal button {
        appearance: none;
        border: 0;
        background: transparent;
        padding: 0;
        margin: 0;
        color: #A3A3A3;
        font-family: Inter, "PingFang SC", "Noto Sans SC", sans-serif;
        font-size: 11px;
        font-weight: 500;
        letter-spacing: 0.2px;
        line-height: 14px;
        cursor: pointer;
      }
      .mwm-i18n-minimal button:hover {
        color: #171717;
      }
      .mwm-i18n-minimal button[data-active="true"] {
        color: #171717;
      }
      .mwm-i18n-minimal .sep {
        color: #E5E5E5;
        font-size: 11px;
        user-select: none;
      }
    `
    document.head.appendChild(style)
  }

  function injectSwitcher() {
    if (document.getElementById("mwm-i18n-switch")) return
    const headerActions =
      document.querySelector("header .flex.items-center.gap-gutter-md:last-child") ||
      document.querySelector("header > div:last-child")
    if (!headerActions) return

    const wrap = document.createElement("div")
    wrap.id = "mwm-i18n-switch"
    wrap.className = "mwm-i18n-minimal"
    wrap.setAttribute("role", "group")
    wrap.setAttribute("aria-label", "Language")

    const items = [
      ["bilingual", "双语"],
      ["en", "EN"],
      ["zh", "中文"],
    ]
    items.forEach(([mode, label], i) => {
      if (i > 0) {
        const sep = document.createElement("span")
        sep.className = "sep"
        sep.textContent = "/"
        sep.setAttribute("aria-hidden", "true")
        wrap.appendChild(sep)
      }
      const btn = document.createElement("button")
      btn.type = "button"
      btn.setAttribute("data-locale-btn", mode)
      btn.textContent = label
      btn.addEventListener("click", () => setMode(mode))
      wrap.appendChild(btn)
    })

    const studio = headerActions.querySelector('a[href="/"]')
    if (studio) headerActions.insertBefore(wrap, studio)
    else headerActions.appendChild(wrap)
  }

  function boot() {
    injectStyles()
    injectSwitcher()
    apply(getMode())
  }

  window.MWM_I18N = { getMode, setMode, apply, t }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot)
  } else {
    boot()
  }
})()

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

    const select = document.getElementById("mwm-i18n-select")
    if (select && select.value !== mode) select.value = mode
  }

  function injectStyles() {
    if (document.getElementById("mwm-i18n-style")) return
    const style = document.createElement("style")
    style.id = "mwm-i18n-style"
    /* Compact shadcn-style Select trigger (h-7 / text-xs) */
    style.textContent = `
      .mwm-i18n-select-wrap {
        position: relative;
        display: inline-flex;
        align-items: center;
        flex-shrink: 0;
      }
      .mwm-i18n-select-wrap::after {
        content: "";
        position: absolute;
        right: 8px;
        top: 50%;
        width: 8px;
        height: 8px;
        pointer-events: none;
        transform: translateY(-60%) rotate(45deg);
        border-right: 1.5px solid #707070;
        border-bottom: 1.5px solid #707070;
      }
      #mwm-i18n-select {
        appearance: none;
        -webkit-appearance: none;
        height: 28px;
        min-width: 72px;
        padding: 0 24px 0 10px;
        border: 1px solid #E5E5E5;
        border-radius: 6px;
        background: #FFFFFF;
        color: #171717;
        font-family: Inter, "PingFang SC", "Noto Sans SC", sans-serif;
        font-size: 12px;
        font-weight: 500;
        letter-spacing: 0.1px;
        line-height: 16px;
        cursor: pointer;
        outline: none;
        box-shadow: none;
      }
      #mwm-i18n-select:hover {
        background: #F5F5F7;
      }
      #mwm-i18n-select:focus-visible {
        border-color: #A3A3A3;
        box-shadow: 0 0 0 2px rgba(23, 23, 23, 0.08);
      }
    `
    document.head.appendChild(style)
  }

  function injectSwitcher() {
    if (document.getElementById("mwm-i18n-select")) return
    const headerActions =
      document.querySelector("header .flex.items-center.gap-gutter-md:last-child") ||
      document.querySelector("header > div:last-child")
    if (!headerActions) return

    const wrap = document.createElement("div")
    wrap.className = "mwm-i18n-select-wrap"

    const select = document.createElement("select")
    select.id = "mwm-i18n-select"
    select.setAttribute("aria-label", "Language")
    ;[
      ["bilingual", "双语"],
      ["en", "EN"],
      ["zh", "中文"],
    ].forEach(([mode, label]) => {
      const opt = document.createElement("option")
      opt.value = mode
      opt.textContent = label
      select.appendChild(opt)
    })
    select.value = getMode()
    select.addEventListener("change", () => setMode(select.value))

    wrap.appendChild(select)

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

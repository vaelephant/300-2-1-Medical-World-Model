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

    document.querySelectorAll("[data-i18n-aria]").forEach((el) => {
      const key = el.getAttribute("data-i18n-aria")
      const value = t(key, mode, mode === "bilingual" ? "en" : mode)
      if (value == null) return
      el.setAttribute("aria-label", value)
      el.setAttribute("title", value)
    })

    const labels = { bilingual: "双语", en: "EN", zh: "中文" }
    const trigger = document.getElementById("mwm-i18n-trigger")
    if (trigger) {
      trigger.title = labels[mode] || mode
      trigger.setAttribute("aria-label", "Language · " + (labels[mode] || mode))
    }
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
    /* Translate icon button — same footprint as fullscreen control */
    style.textContent = `
      .mwm-i18n-root {
        position: relative;
        display: inline-flex;
        flex-shrink: 0;
      }
      #mwm-i18n-trigger {
        appearance: none;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 28px;
        height: 28px;
        padding: 0;
        border-radius: 6px;
        border: 1px solid #E5E5E5;
        background: #FFFFFF;
        color: #171717;
        cursor: pointer;
        transition: background 120ms ease-out;
      }
      #mwm-i18n-trigger:hover {
        background: #F5F5F7;
      }
      #mwm-i18n-trigger .material-symbols-outlined {
        font-size: 16px;
        line-height: 1;
        font-variation-settings: "FILL" 0, "wght" 400, "GRAD" 0, "opsz" 20;
      }
      #mwm-i18n-menu {
        position: absolute;
        top: calc(100% + 6px);
        right: 0;
        z-index: 60;
        min-width: 88px;
        padding: 4px;
        background: #FFFFFF;
        border: 1px solid #E5E5E5;
        border-radius: 6px;
        box-shadow: 0 4px 16px rgba(23, 23, 23, 0.08);
      }
      #mwm-i18n-menu[hidden] {
        display: none !important;
      }
      #mwm-i18n-menu button {
        appearance: none;
        display: block;
        width: 100%;
        border: 0;
        background: transparent;
        text-align: left;
        padding: 6px 10px;
        border-radius: 4px;
        color: #707070;
        font-family: Inter, "PingFang SC", "Noto Sans SC", sans-serif;
        font-size: 12px;
        font-weight: 500;
        letter-spacing: 0.1px;
        cursor: pointer;
      }
      #mwm-i18n-menu button:hover {
        background: #F5F5F7;
        color: #171717;
      }
      #mwm-i18n-menu button[data-active="true"] {
        color: #171717;
        background: #F5F5F7;
      }
    `
    document.head.appendChild(style)
  }

  function injectSwitcher() {
    if (document.getElementById("mwm-i18n-root")) return
    const headerActions =
      document.querySelector("header .flex.items-center.gap-gutter-md:last-child") ||
      document.querySelector("header > div:last-child")
    if (!headerActions) return

    const root = document.createElement("div")
    root.id = "mwm-i18n-root"
    root.className = "mwm-i18n-root"

    const trigger = document.createElement("button")
    trigger.type = "button"
    trigger.id = "mwm-i18n-trigger"
    trigger.setAttribute("aria-haspopup", "menu")
    trigger.setAttribute("aria-expanded", "false")
    const icon = document.createElement("span")
    icon.className = "material-symbols-outlined"
    icon.setAttribute("aria-hidden", "true")
    icon.textContent = "translate"
    trigger.appendChild(icon)

    const menu = document.createElement("div")
    menu.id = "mwm-i18n-menu"
    menu.setAttribute("role", "menu")
    menu.hidden = true

    ;[
      ["bilingual", "双语"],
      ["en", "EN"],
      ["zh", "中文"],
    ].forEach(([mode, label]) => {
      const btn = document.createElement("button")
      btn.type = "button"
      btn.setAttribute("role", "menuitemradio")
      btn.setAttribute("data-locale-btn", mode)
      btn.textContent = label
      btn.addEventListener("click", () => {
        setMode(mode)
        menu.hidden = true
        trigger.setAttribute("aria-expanded", "false")
      })
      menu.appendChild(btn)
    })

    function closeMenu() {
      menu.hidden = true
      trigger.setAttribute("aria-expanded", "false")
    }

    trigger.addEventListener("click", (e) => {
      e.stopPropagation()
      const open = menu.hidden
      menu.hidden = !open
      trigger.setAttribute("aria-expanded", open ? "true" : "false")
    })

    document.addEventListener("click", (e) => {
      if (!root.contains(e.target)) closeMenu()
    })
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeMenu()
    })

    root.appendChild(trigger)
    root.appendChild(menu)

    const studio = headerActions.querySelector('a[href="/studio"]')
    if (studio) headerActions.insertBefore(root, studio)
    else headerActions.appendChild(root)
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

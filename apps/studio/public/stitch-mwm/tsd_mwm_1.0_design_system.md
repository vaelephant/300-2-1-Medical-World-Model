---
name: "TSD · MWM 1.0 — Medical World Model"
description: "Swiss-editorial scientific computing and Apple-minimalist light-mode design system for a hepatocellular carcinoma patient digital twin workstation."
---

## Overview

TSD · MWM 1.0 (Medical World Model / 医疗世界模型) by DR.SeeK is a scientific patient digital twin desktop workstation. The interface embodies **Medical Science × Apple Minimalism × Scientific Computing**: calm, precise, and unhurried, communicating computational intelligence through large scientific visualizations, restrained color coding, and Swiss editorial typography rather than decorative graphics or generic SaaS dashboard widgets.

- **Target Audience:** Clinical researchers, computational biologists, hepatology specialists, and executive product launch viewers (1920 × 1080, 2560 × 1440, 3840 × 2160 full-screen 16:9 presentation).
- **Design Principles:** Generous whitespace, strict alignment, hairline 1px borders, tabular numerical precision, asymmetrical editorial layouts, and zero visual clutter (no heavy shadows, no gradients, no glassmorphism, no neon glows).

## Colors

A disciplined light-mode scientific palette where neutral grays establish architectural calm and **Medical Red** (`#D92D35`) acts as a surgical focal accent reserved strictly for current patient states, prediction trajectories, active selections, and primary interactions—never as an unvalidated clinical risk indicator.

- **Main Background (`light.surface`):** `#F5F5F7` — Calm, neutral canvas surrounding content workspaces.
- **Content Surface (`light.surface-container`):** `#FFFFFF` — Crisp, distraction-free substrate for scientific charts, anatomical renderings, and state matrices.
- **Primary Brand Accent (`medical-red`):** `#D92D35` — Current patient state, Scenario A, primary prediction trajectory, active navigation state.
- **Historical Observations (`historical-zinc`):** `#A1A1AA` — Past clinical observations and historical latent trajectories.
- **Scenario B (`scenario-slate`):** `#64748B` — Slate gray-blue reserved for TACE intervention scenario comparison.
- **Scenario C (`scenario-teal`):** `#527D83` — Muted teal reserved for Systemic Therapy scenario comparison.

```yaml
colors:
  medical-red: "#D92D35"
  on-medical-red: "#FFFFFF"
  medical-red-tint: "#FFEDEB"
  medical-red-deep: "#930016"
  historical-zinc: "#A1A1AA"
  scenario-slate: "#64748B"
  on-scenario-slate: "#FFFFFF"
  scenario-teal: "#527D83"
  on-scenario-teal: "#FFFFFF"
  light:
    primary: "#D92D35"
    on-primary: "#FFFFFF"
    surface: "#F5F5F7"
    surface-container: "#FFFFFF"
    surface-subtle: "#FAFAFA"
    on-surface: "#171717"
    on-surface-variant: "#707070"
    outline: "#A3A3A3"
    outline-variant: "#E5E5E5"
```

## Typography

Bilingual Swiss-editorial hierarchy pairing **Inter** for primary English headings, UI controls, and tabular numerical readouts (`tabular-nums`), **Noto Sans SC** (complementing system PingFang SC) for concise Chinese subtitles, and **Source Code Pro** for patient identifiers, timestamps, and latent-state vector indices. Major page titles always pair an English headline on top with a smaller Chinese subtitle directly below; minor labels remain monolingual English to preserve clarity.

```yaml
typography:
  display-lg:
    fontFamily: "Inter"
    fontSize: 36px
    fontWeight: 500
    lineHeight: 42px
    letterSpacing: -0.75px
  display-lg-mobile:
    fontFamily: "Inter"
    fontSize: 28px
    fontWeight: 500
    lineHeight: 34px
    letterSpacing: -0.5px
  headline-lg:
    fontFamily: "Inter"
    fontSize: 26px
    fontWeight: 500
    lineHeight: 32px
    letterSpacing: -0.5px
  headline-md:
    fontFamily: "Inter"
    fontSize: 18px
    fontWeight: 500
    lineHeight: 24px
    letterSpacing: -0.25px
  title-sm:
    fontFamily: "Inter"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: -0.1px
  body-md:
    fontFamily: "Inter"
    fontSize: 13px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
  body-sm:
    fontFamily: "Inter"
    fontSize: 12px
    fontWeight: 400
    lineHeight: 18px
    letterSpacing: 0px
  label-md:
    fontFamily: "Inter"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0.1px
  label-sm:
    fontFamily: "Inter"
    fontSize: 11px
    fontWeight: 500
    lineHeight: 14px
    letterSpacing: 0.2px
  cjk-subtitle:
    fontFamily: "Noto Sans SC"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0.2px
  cjk-label:
    fontFamily: "Noto Sans SC"
    fontSize: 11px
    fontWeight: 400
    lineHeight: 16px
    letterSpacing: 0.2px
  mono-md:
    fontFamily: "Source Code Pro"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0px
  mono-sm:
    fontFamily: "Source Code Pro"
    fontSize: 11px
    fontWeight: 400
    lineHeight: 14px
    letterSpacing: 0px
```

## Layout & Spacing

Designed primarily for a **1920 × 1080** desktop workstation (scaling cleanly to 2560 × 1440 and 3840 × 2160) with a compact 48px global header, a 44px horizontal 5-step navigation bar, a dominant central visualization workspace, and a 32px bottom status bar—eliminating traditional administrative sidebars. All grids and panels align to a strict 4px/8px spatial rhythm.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 12px
  gutter-lg: 16px
  gutter-xl: 24px
  section: 32px
  page-margin: 24px
```

## Elevation & Depth

Flat architectural layering. Hierarchy is communicated through tonal surface contrast (`#F5F5F7` canvas vs. `#FFFFFF` content panels) and crisp `1px` hairline borders (`#E5E5E5`). Heavy drop shadows, glowing blurs, and glassmorphism are strictly prohibited. Floating presentation controls use a clean `#FFFFFF` surface with a subtle `1px` `#E5E5E5` border and minimal `0 4px 16px rgba(23,23,23,0.06)` elevation.

## Shapes

Restrained, precision-machined radii. Panels and scientific chart frames use subtle `6px` (`DEFAULT`) or `8px` (`md`) corners—never overly bubbly or pill-heavy SaaS cards. Interactive buttons and segmented controls use `4px` (`sm`) or `6px` (`DEFAULT`), while timeline nodes and status dots are `9999px` (`full`).

```yaml
rounded:
  none: 0px
  sm: 4px
  DEFAULT: 6px
  md: 8px
  lg: 12px
  full: 9999px
```

## Motion & Micro-interaction

Surgical, immediate, and calm. Interactive state changes resolve in `120ms`, while chart trajectory transitions and temporal playback scrubbers use smooth `240ms` cubic-bezier curves. Nothing loops decoratively.

```yaml
motion:
  state-change:
    duration: 120ms
    delay: 0ms
    timingFunction: ease-out
  trajectory-transition:
    duration: 240ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
```

## Voice & Content Strategy

- **Tone:** Scientific, precise, calm, and non-prescriptive.
- **Capitalisation:** Title Case for screen titles and scenario names; Sentence case for clinical notes and disclaimers.
- **Clinical Restraint:** Never display unvalidated clinical risk scores, invented efficacy percentages, or treatment recommendations. Explicitly mark all example data as **Synthetic Patient · Research Use Only**.
- **Numerical Formatting:** All clinical measurements, timestamps, latent indices, and forecast bounds use `tabular-nums` with consistent ISO dates (`YYYY-MM-DD`) and standard clinical units (`ng/mL`, `U/L`, `g/L`, `µmol/L`, `mm`).

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Tabs** → `@components/tabs.html` — `tabs-horizontal`, `tabs-with-icon`
- **Typography** → `@components/typography.html` — `typography-display`, `typography-body`, `typography-label`

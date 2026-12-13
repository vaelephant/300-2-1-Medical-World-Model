import type { ClinicalScene, FeatureKey } from "../types"

/**
 * Demo input parameters only — never stores fake prediction outputs.
 * Results always come from live PackageInference via simulation API.
 */
export const presentationConfig = {
  modelId: "release:active" as const,
  modelLabel: "TSD · MWM 1.0 · Research Release",
  modelVersion: "1.0-research-candidate",

  /** High completeness + enough treatments for Journey demo. */
  demoPatientId: "SYN00027",
  /** Curated shortlist for interactive mode (all from release:active). */
  demoPatientIds: [
    "SYN00027",
    "SYN00042",
    "SYN00009",
    "SYN00018",
    "SYN00046",
  ],
  startIndex: 12,
  horizon: 3,
  intervalDays: 30,
  defaultFeature: "afp" as FeatureKey,
  intervalMethod: "conformal" as const,
  doseIntensity: 1,

  scenarios: [
    { id: "A", name: "No New Intervention", modality: "none", dose: 0 },
    { id: "B", name: "TACE Scenario", modality: "tace", dose: 1 },
    {
      id: "C",
      name: "Systemic Therapy Scenario",
      modality: "systemic",
      dose: 1,
    },
  ],

  /** Reveal index relative to startIndex for Digital Twin Update (Phase 3). */
  nextObservationOffset: 1,

  sceneDurationsMs: {
    journey: 10_000,
    evolution: 15_000,
    prediction: 20_000,
    simulation: 25_000,
    update: 10_000,
  } satisfies Record<ClinicalScene, number>,

  storageKey: "mwm-clinical-experience-v1",
} as const

export type PresentationConfig = typeof presentationConfig

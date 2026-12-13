import type { ClinicalScene, FeatureKey } from "../types"
import { PATIENT_ID, ANCHOR } from "../mock/mock-provider"

/**
 * Demo / presentation parameters. Forecast outputs come from Mock Provider
 * this phase (not live model inference).
 */
export const presentationConfig = {
  dataMode: "mock" as const,
  modelId: "mock:demo" as const,
  modelLabel: "TSD · MWM 1.0 · Mock Demo",
  modelVersion: "mock-demo-1.0",

  demoPatientId: PATIENT_ID,
  demoPatientIds: [PATIENT_ID] as readonly string[],
  startIndex: ANCHOR,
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

  nextObservationOffset: 1,

  sceneDurationsMs: {
    journey: 10_000,
    evolution: 15_000,
    prediction: 20_000,
    simulation: 25_000,
    update: 10_000,
  } satisfies Record<ClinicalScene, number>,

  sceneOrder: [
    "journey",
    "evolution",
    "prediction",
    "simulation",
    "update",
  ] as const satisfies readonly ClinicalScene[],

  storageKey: "mwm-clinical-experience-v2-mock",
} as const

export type PresentationConfig = typeof presentationConfig

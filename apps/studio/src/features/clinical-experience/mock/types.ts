import type { FeatureKey, Forecast, Visit } from "../types"

export type DemoPatientMeta = {
  patient_id: string
  display_name: string
  sex_label: string
  age_years: number
  diagnosis: string
  etiology: string
  stage_label: string
  visits: number
  research_only: true
  data_source: "mock-synthetic-demo"
}

export type IntervalLevel = "80" | "90" | "95"

export type ScenarioId = "A" | "B" | "C"

export type ScenarioDef = {
  id: ScenarioId
  name: string
  modality: "none" | "tace" | "systemic"
  dose: number
  color: string
}

export type MockBundle = {
  meta: DemoPatientMeta
  visits: Visit[]
  /** 128-D latent per historical visit (same length as visits). */
  latents: number[][]
  /** Follow-up observations after the demo anchor (for Digital Twin Update). */
  followUps: Visit[]
  followUpLatents: number[][]
  /** Precomputed forecasts keyed by scenario|horizon|interval|method|feature-agnostic. */
  forecasts: Record<string, Forecast>
  scenarios: ScenarioDef[]
  anchorIndex: number
  disclaimer: string
}

export type ForecastRequest = {
  patient_id: string
  start_index: number
  horizon: number
  interval_days: number
  modality: string
  dose_intensity: number
  interval_method: "gaussian" | "conformal"
}

export type ClinicalDataProvider = {
  mode: "mock" | "live"
  listPatients(): Promise<{ patient_id: string; visits: number }[]>
  getPatient(patientId: string): Promise<{
    patient_id: string
    visits: Visit[]
    latents: number[][]
    meta: DemoPatientMeta
  }>
  getForecast(req: ForecastRequest): Promise<Forecast>
  getScenarios(): ScenarioDef[]
  getFollowUps(patientId: string): Promise<{
    visits: Visit[]
    latents: number[][]
  }>
  getBundle(patientId: string): MockBundle
}

export const MOCK_FEATURE_BASE: Record<FeatureKey, number> = {
  afp: 42,
  alt: 38,
  ast: 40,
  tbil: 16,
  albumin: 39,
  inr: 1.05,
  platelet: 145,
  creatinine: 0.9,
  tumor_size_cm: 2.4,
  tumor_number: 1,
}

export type ClinicalScene =
  | "journey"
  | "evolution"
  | "prediction"
  | "simulation"
  | "update"

export type Visit = {
  index: number
  day: number
  features: Record<string, number | null>
  treatments: string[]
}

export type PatientSummary = {
  patient_id: string
  visits: number
  data_source?: string
}

export type PatientDetail = {
  patient_id: string
  data_source?: string
  research_only?: boolean
  visits: Visit[]
}

export type Forecast = {
  patient_id: string
  mode: string
  start_day: number
  history: Visit[]
  actual: Visit[]
  initial_latent: number[]
  predictions: {
    step: number
    day: number
    features: Record<string, number>
    latent: number[]
    intervals?: Record<
      string,
      Record<string, { lower: number; upper: number }>
    >
  }[]
  warning: string
  calibrated?: boolean | null
  interval_method?: "gaussian" | "conformal" | null
  model_version?: string
  coverage_warning?: string | null
}

export type SimulationStatus = {
  models: {
    id: string
    label: string
    calibration_available?: boolean
    calibration_id?: string | null
  }[]
  ready: boolean
  treatments: string[]
  max_horizon: number
  research_only?: boolean
  data_source?: string
}

export const FEATURE_KEYS = [
  "afp",
  "alt",
  "ast",
  "tbil",
  "albumin",
  "inr",
  "platelet",
  "creatinine",
  "tumor_size_cm",
  "tumor_number",
] as const

export type FeatureKey = (typeof FEATURE_KEYS)[number]

export const FEATURE_LABELS: Record<FeatureKey, string> = {
  afp: "AFP (Alpha-fetoprotein)",
  alt: "ALT",
  ast: "AST",
  tbil: "Total Bilirubin",
  albumin: "Serum Albumin",
  inr: "INR",
  platelet: "Platelets",
  creatinine: "Creatinine",
  tumor_size_cm: "Tumor Size",
  tumor_number: "Tumor Number",
}

/** Primary markers shown as observation cards (Stitch right panel). */
export const PRIMARY_FEATURE_KEYS: FeatureKey[] = [
  "afp",
  "alt",
  "ast",
  "albumin",
  "tbil",
  "platelet",
]

export const FEATURE_UNITS: Record<FeatureKey, string> = {
  afp: "ng/mL",
  alt: "U/L",
  ast: "U/L",
  tbil: "μmol/L",
  albumin: "g/L",
  inr: "",
  platelet: "×10⁹/L",
  creatinine: "mg/dL",
  tumor_size_cm: "cm",
  tumor_number: "count",
}

export const SCENE_META: {
  id: ClinicalScene
  index: string
  en: string
  zh: string
  available: boolean
}[] = [
  {
    id: "journey",
    index: "01",
    en: "Patient Journey",
    zh: "患者全病程",
    available: true,
  },
  {
    id: "evolution",
    index: "02",
    en: "Disease Evolution",
    zh: "疾病演化建模",
    available: false,
  },
  {
    id: "prediction",
    index: "03",
    en: "Future Prediction",
    zh: "未来病情预测",
    available: false,
  },
  {
    id: "simulation",
    index: "04",
    en: "Treatment Simulation",
    zh: "治疗情景推演",
    available: false,
  },
  {
    id: "update",
    index: "05",
    en: "Digital Twin Update",
    zh: "数字孪生更新",
    available: false,
  },
]

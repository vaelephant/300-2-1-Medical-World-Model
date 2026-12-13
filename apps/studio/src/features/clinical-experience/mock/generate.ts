import { FEATURE_KEYS, type FeatureKey, type Forecast, type Visit } from "../types"
import { mulberry32, randn } from "./rng"
import { MOCK_FEATURE_BASE, type MockBundle, type ScenarioDef } from "./types"

const SEED = 20251213
const PATIENT_ID = "PT-HCC-0419"
const N_VISITS = 24
const ANCHOR = 18 // 0-based → visit 19 as t₀ demo default (enough history + room for follow-ups)
const LATENT_DIM = 128

const SCENARIOS: ScenarioDef[] = [
  {
    id: "A",
    name: "No New Intervention",
    modality: "none",
    dose: 0,
    color: "#D92D35",
  },
  {
    id: "B",
    name: "TACE Scenario",
    modality: "tace",
    dose: 1,
    color: "#64748B",
  },
  {
    id: "C",
    name: "Systemic Therapy Scenario",
    modality: "systemic",
    dose: 1,
    color: "#527D83",
  },
]

function clamp(v: number, lo: number, hi: number) {
  return Math.max(lo, Math.min(hi, v))
}

function makeLatent(
  rng: () => number,
  disease: number,
  treatment: number,
  noise = 0.08,
): number[] {
  const z = new Array<number>(LATENT_DIM)
  for (let i = 0; i < LATENT_DIM; i++) {
    const wave =
      Math.sin(i * 0.41 + disease * 1.7) * 0.55 +
      Math.cos(i * 0.17 - treatment * 0.9) * 0.35 +
      disease * (0.15 + (i % 7) * 0.01) -
      treatment * (0.12 + (i % 5) * 0.008)
    z[i] = wave + randn(rng) * noise
  }
  return z
}

function featureFromState(
  disease: number,
  treatment: number,
  key: FeatureKey,
  rng: () => number,
  missingChance: number,
): number | null {
  if (rng() < missingChance) return null
  const base = MOCK_FEATURE_BASE[key]
  const drift: Record<FeatureKey, number> = {
    afp: disease * 95 - treatment * 28,
    alt: disease * 22 - treatment * 6,
    ast: disease * 24 - treatment * 5,
    tbil: disease * 8 - treatment * 1.5,
    albumin: -disease * 4.5 + treatment * 1.2,
    inr: disease * 0.18 - treatment * 0.04,
    platelet: -disease * 35 + treatment * 12,
    creatinine: disease * 0.12 - treatment * 0.02,
    tumor_size_cm: disease * 1.8 - treatment * 0.55,
    tumor_number: disease > 0.65 ? 2 : 1,
  }
  const noiseScale: Record<FeatureKey, number> = {
    afp: 8,
    alt: 3,
    ast: 3,
    tbil: 0.8,
    albumin: 0.35,
    inr: 0.03,
    platelet: 4,
    creatinine: 0.04,
    tumor_size_cm: 0.12,
    tumor_number: 0,
  }
  let v = base + drift[key] + randn(rng) * noiseScale[key]
  if (key === "tumor_number") v = Math.round(clamp(v, 1, 3))
  if (key === "afp") v = clamp(v, 5, 1200)
  if (key === "albumin") v = clamp(v, 24, 48)
  if (key === "platelet") v = clamp(v, 40, 280)
  if (key === "tumor_size_cm") v = clamp(v, 0.8, 8)
  return Number(v.toFixed(key === "tumor_number" || key === "inr" ? 2 : 2))
}

function buildVisits(rng: () => number): {
  visits: Visit[]
  latents: number[][]
  diseasePath: number[]
  treatmentPath: number[]
} {
  const visits: Visit[] = []
  const latents: number[][] = []
  const diseasePath: number[] = []
  const treatmentPath: number[] = []

  let day = 0
  let disease = 0.22
  let treatment = 0
  const txAt = new Set([5, 11, 16]) // treatment event indices

  for (let i = 0; i < N_VISITS; i++) {
    const gap = 28 + Math.floor(rng() * 55) // irregular 28–82 days
    if (i > 0) day += gap

    // Slow progression with post-treatment dips
    disease += 0.018 + rng() * 0.012
    if (txAt.has(i)) {
      treatment = 1
      disease = Math.max(0.15, disease - 0.12 - rng() * 0.05)
    } else {
      treatment *= 0.82
    }

    const missingChance = i === 3 || i === 9 || i === 14 ? 0.28 : 0.06
    const features: Record<string, number | null> = {}
    for (const key of FEATURE_KEYS) {
      features[key] = featureFromState(
        disease,
        treatment,
        key,
        rng,
        missingChance,
      )
    }

    const treatments: string[] = []
    if (txAt.has(i)) {
      treatments.push(i === 5 ? "resection" : i === 11 ? "tace" : "systemic")
    } else {
      treatments.push("none")
    }

    visits.push({ index: i, day, features, treatments })
    latents.push(makeLatent(rng, disease, treatment))
    diseasePath.push(disease)
    treatmentPath.push(treatment)
  }

  return { visits, latents, diseasePath, treatmentPath }
}

function nestedIntervals(
  center: number,
  spread: number,
  method: "gaussian" | "conformal",
): Record<string, Record<string, { lower: number; upper: number }>> {
  const scale = method === "conformal" ? 1.12 : 1
  const mk = (k: number) => ({
    lower: Number((center - spread * k * scale).toFixed(2)),
    upper: Number((center + spread * k * scale).toFixed(2)),
  })
  // Nested: 80 ⊂ 90 ⊂ 95
  return {
    "80": Object.fromEntries(FEATURE_KEYS.map((f) => [f, mk(1.0)])),
    "90": Object.fromEntries(FEATURE_KEYS.map((f) => [f, mk(1.35)])),
    "95": Object.fromEntries(FEATURE_KEYS.map((f) => [f, mk(1.75)])),
  }
}

function forecastKey(
  modality: string,
  horizon: number,
  intervalDays: number,
  method: string,
  startIndex: number,
) {
  return `${modality}|h${horizon}|d${intervalDays}|${method}|s${startIndex}`
}

function buildForecast(
  visits: Visit[],
  latents: number[][],
  startIndex: number,
  horizon: number,
  intervalDays: number,
  modality: string,
  dose: number,
  method: "gaussian" | "conformal",
  rng: () => number,
): Forecast {
  const start = visits[startIndex]
  const z0 = latents[startIndex]
  const history = visits.slice(0, startIndex + 1)
  const disease0 =
    0.2 +
    (start.features.afp ?? 100) / 400 +
    (start.features.tumor_size_cm ?? 2) / 10
  let disease = disease0
  let treatment =
    modality === "none" ? 0 : dose * (modality === "tace" ? 0.85 : 0.95)

  const predictions: Forecast["predictions"] = []
  for (let step = 1; step <= horizon; step++) {
    const day = start.day + step * intervalDays
    // Scenario dynamics
    if (modality === "none") {
      disease += 0.045 + step * 0.008
      treatment *= 0.7
    } else if (modality === "tace") {
      disease += 0.01 - 0.025 * Math.exp(-step * 0.35) + step * 0.004
      treatment = Math.max(0.2, treatment * 0.88)
    } else {
      disease += 0.005 - 0.035 * Math.exp(-step * 0.25) + step * 0.003
      treatment = Math.max(0.25, treatment * 0.9)
    }
    disease = clamp(disease, 0.05, 1.6)

    const features: Record<string, number> = {}
    for (const key of FEATURE_KEYS) {
      const v = featureFromState(disease, treatment, key, rng, 0)
      features[key] = v ?? MOCK_FEATURE_BASE[key]
    }
    const latent = makeLatent(rng, disease, treatment, 0.05)
    const spread = 6 + step * 3.5 + (method === "conformal" ? 2 : 0)
    predictions.push({
      step,
      day,
      features,
      latent,
      intervals: nestedIntervals(features.afp, spread, method),
    })
    // Fix intervals per-feature based on each feature center
    const intervals: Forecast["predictions"][0]["intervals"] = {
      "80": {},
      "90": {},
      "95": {},
    }
    for (const key of FEATURE_KEYS) {
      const c = features[key]
      const s =
        (key === "afp" ? 10 : key === "platelet" ? 8 : 2.5) *
        (1 + step * 0.35) *
        (method === "conformal" ? 1.1 : 1)
      intervals!["80"][key] = {
        lower: Number((c - s).toFixed(2)),
        upper: Number((c + s).toFixed(2)),
      }
      intervals!["90"][key] = {
        lower: Number((c - s * 1.35).toFixed(2)),
        upper: Number((c + s * 1.35).toFixed(2)),
      }
      intervals!["95"][key] = {
        lower: Number((c - s * 1.75).toFixed(2)),
        upper: Number((c + s * 1.75).toFixed(2)),
      }
    }
    predictions[predictions.length - 1].intervals = intervals
  }

  return {
    patient_id: PATIENT_ID,
    mode: "simulation",
    start_day: start.day,
    history,
    actual: [],
    initial_latent: z0,
    predictions,
    warning:
      "Mock / Synthetic Demo — illustrative trajectories only. Not model inference.",
    calibrated: method === "conformal",
    interval_method: method,
    model_version: "mock-demo-1.0",
    coverage_warning: null,
  }
}

function buildFollowUps(
  rng: () => number,
  lastVisit: Visit,
  lastDisease: number,
): { visits: Visit[]; latents: number[][] } {
  const visits: Visit[] = []
  const latents: number[][] = []
  let day = lastVisit.day
  let disease = lastDisease * 0.92
  let treatment = 0.4
  for (let i = 0; i < 3; i++) {
    day += 28 + Math.floor(rng() * 10)
    disease = clamp(disease - 0.04 + rng() * 0.03, 0.1, 1.2)
    treatment *= 0.85
    const features: Record<string, number | null> = {}
    for (const key of FEATURE_KEYS) {
      features[key] = featureFromState(disease, treatment, key, rng, 0.05)
    }
    visits.push({
      index: N_VISITS + i,
      day,
      features,
      treatments: ["none"],
    })
    latents.push(makeLatent(rng, disease, treatment, 0.05))
  }
  return { visits, latents }
}

function createBundle(): MockBundle {
  const rng = mulberry32(SEED)
  const { visits, latents, diseasePath } = buildVisits(rng)
  const forecasts: Record<string, Forecast> = {}
  const horizons = [1, 2, 3, 4, 5]
  const intervals = [30, 60, 90, 120]
  const methods: Array<"gaussian" | "conformal"> = ["gaussian", "conformal"]
  const startIndices = [ANCHOR, ANCHOR - 1, visits.length - 1]

  for (const startIndex of startIndices) {
    for (const scenario of SCENARIOS) {
      for (const horizon of horizons) {
        for (const intervalDays of intervals) {
          for (const method of methods) {
            const key = forecastKey(
              scenario.modality,
              horizon,
              intervalDays,
              method,
              startIndex,
            )
            // Dedicated sub-rng from key hash for stability
            let h = 0
            for (let i = 0; i < key.length; i++) h = (h * 31 + key.charCodeAt(i)) | 0
            const sub = mulberry32(SEED ^ h)
            forecasts[key] = buildForecast(
              visits,
              latents,
              startIndex,
              horizon,
              intervalDays,
              scenario.modality,
              scenario.dose,
              method,
              sub,
            )
          }
        }
      }
    }
  }

  const follow = buildFollowUps(rng, visits[ANCHOR], diseasePath[ANCHOR])

  return {
    meta: {
      patient_id: PATIENT_ID,
      display_name: "Synthetic HCC Twin",
      sex_label: "Male",
      age_years: 58,
      diagnosis: "Hepatocellular Carcinoma",
      etiology: "HBV+ · Child-Pugh A6",
      stage_label: "BCLC-B",
      visits: N_VISITS,
      research_only: true,
      data_source: "mock-synthetic-demo",
    },
    visits,
    latents,
    followUps: follow.visits,
    followUpLatents: follow.latents,
    forecasts,
    scenarios: SCENARIOS,
    anchorIndex: ANCHOR,
    disclaimer:
      "Mock / Synthetic Demo · Research Use Only — not live model inference.",
  }
}

/** Singleton — generated once per module load. */
export const MOCK_BUNDLE: MockBundle = createBundle()

export function getForecastFromBundle(
  bundle: MockBundle,
  req: {
    start_index: number
    horizon: number
    interval_days: number
    modality: string
    interval_method: "gaussian" | "conformal"
  },
): Forecast {
  const key = forecastKey(
    req.modality,
    req.horizon,
    req.interval_days,
    req.interval_method,
    req.start_index,
  )
  const hit = bundle.forecasts[key]
  if (hit) return hit
  // Fallback nearest
  const fallback = forecastKey(
    req.modality,
    Math.max(1, Math.min(5, req.horizon)),
    30,
    req.interval_method,
    bundle.anchorIndex,
  )
  return (
    bundle.forecasts[fallback] ??
    Object.values(bundle.forecasts)[0]
  )
}

export { PATIENT_ID, ANCHOR, SCENARIOS }

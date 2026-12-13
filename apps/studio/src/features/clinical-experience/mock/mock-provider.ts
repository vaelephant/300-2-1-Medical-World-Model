import {
  ANCHOR,
  getForecastFromBundle,
  MOCK_BUNDLE,
  PATIENT_ID,
} from "./generate"
import type { ClinicalDataProvider, ForecastRequest } from "./types"

export const mockProvider: ClinicalDataProvider = {
  mode: "mock",

  async listPatients() {
    return [
      {
        patient_id: PATIENT_ID,
        visits: MOCK_BUNDLE.visits.length,
      },
    ]
  },

  async getPatient(patientId: string) {
    if (patientId !== PATIENT_ID && patientId !== "SYN00027") {
      // Accept Studio demo IDs by aliasing to the mock twin
    }
    return {
      patient_id: PATIENT_ID,
      visits: MOCK_BUNDLE.visits,
      latents: MOCK_BUNDLE.latents,
      meta: MOCK_BUNDLE.meta,
    }
  },

  async getForecast(req: ForecastRequest) {
    return getForecastFromBundle(MOCK_BUNDLE, {
      start_index: req.start_index,
      horizon: req.horizon,
      interval_days: req.interval_days,
      modality: req.modality,
      interval_method: req.interval_method,
    })
  },

  getScenarios() {
    return MOCK_BUNDLE.scenarios
  },

  async getFollowUps() {
    return {
      visits: MOCK_BUNDLE.followUps,
      latents: MOCK_BUNDLE.followUpLatents,
    }
  },

  getBundle() {
    return MOCK_BUNDLE
  },
}

export { PATIENT_ID, ANCHOR, MOCK_BUNDLE }

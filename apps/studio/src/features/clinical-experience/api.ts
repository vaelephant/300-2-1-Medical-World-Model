import type {
  Forecast,
  PatientDetail,
  PatientSummary,
  SimulationStatus,
} from "./types"

const BASE = "/api/v1/simulation"

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(BASE + path, { cache: "no-store", ...init })
  if (!response.ok) {
    const body = await response.json().catch(() => null)
    throw new Error(
      typeof body?.detail === "string" ? body.detail : `API ${response.status}`,
    )
  }
  return response.json() as Promise<T>
}

export function fetchStatus() {
  return request<SimulationStatus>("/status")
}

export function fetchPatients(modelId: string) {
  return request<{ patients: PatientSummary[] }>(
    `/patients?model_id=${encodeURIComponent(modelId)}`,
  )
}

export function fetchPatient(modelId: string, patientId: string) {
  return request<PatientDetail>(
    `/patients/${encodeURIComponent(patientId)}?model_id=${encodeURIComponent(modelId)}`,
  )
}

export function fetchForecast(body: {
  model_id: string
  patient_id: string
  start_index: number
  mode: "replay" | "simulation"
  horizon: number
  interval_days: number
  modality: string
  dose_intensity: number
  interval_method: "gaussian" | "conformal"
}) {
  return request<Forecast>("/forecast", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  })
}

export async function fetchHealth() {
  const response = await fetch("/health", { cache: "no-store" })
  if (!response.ok) throw new Error(`Health ${response.status}`)
  return response.json() as Promise<{
    status: string
    package_inference?: boolean
    release?: string
    package_error?: string
  }>
}

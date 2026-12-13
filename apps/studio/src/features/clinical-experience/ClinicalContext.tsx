import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react"
import { useQuery } from "@tanstack/react-query"
import { useSearchParams } from "react-router-dom"

import {
  fetchForecast,
  fetchHealth,
  fetchPatient,
  fetchPatients,
  fetchStatus,
} from "./api"
import { presentationConfig } from "./presentation/presentation-config"
import type { ClinicalScene, FeatureKey, Forecast, Visit } from "./types"
import { SCENE_META } from "./types"

type Persisted = {
  patientId: string
  startIndex: number
  feature: FeatureKey
  scene: ClinicalScene
}

type ClinicalContextValue = {
  scene: ClinicalScene
  setScene: (scene: ClinicalScene) => void
  patientId: string
  setPatientId: (id: string) => void
  startIndex: number
  setStartIndex: (index: number) => void
  feature: FeatureKey
  setFeature: (key: FeatureKey) => void
  presentationMode: boolean
  setPresentationMode: (on: boolean) => void
  modelId: string
  modelLabel: string
  modelVersion: string | null
  packageReady: boolean
  connected: boolean
  patients: { patient_id: string; visits: number }[]
  visits: Visit[]
  currentVisit: Visit | null
  latent: number[] | null
  forecast: Forecast | null
  loading: boolean
  error: string | null
  refresh: () => void
}

const ClinicalContext = createContext<ClinicalContextValue | null>(null)

function readPersisted(): Partial<Persisted> {
  try {
    const raw = sessionStorage.getItem(presentationConfig.storageKey)
    if (!raw) return {}
    return JSON.parse(raw) as Persisted
  } catch {
    return {}
  }
}

function writePersisted(value: Persisted) {
  sessionStorage.setItem(presentationConfig.storageKey, JSON.stringify(value))
}

function sceneFromParam(value: string | null): ClinicalScene | null {
  if (!value) return null
  return SCENE_META.some((s) => s.id === value) ? (value as ClinicalScene) : null
}

export function ClinicalProvider({ children }: { children: ReactNode }) {
  const [params, setParams] = useSearchParams()
  const persisted = useMemo(() => readPersisted(), [])

  const initialScene =
    sceneFromParam(params.get("scene")) ?? persisted.scene ?? "journey"

  const [scene, setSceneState] = useState<ClinicalScene>(initialScene)
  const [patientId, setPatientIdState] = useState(
    persisted.patientId || presentationConfig.demoPatientId,
  )
  const [startIndex, setStartIndexState] = useState(
    persisted.startIndex ?? presentationConfig.startIndex,
  )
  const [feature, setFeatureState] = useState<FeatureKey>(
    persisted.feature ?? presentationConfig.defaultFeature,
  )
  const [presentationMode, setPresentationMode] = useState(
    params.get("mode") === "presentation",
  )

  const health = useQuery({
    queryKey: ["ce-health"],
    queryFn: fetchHealth,
    refetchInterval: 5000,
  })
  const status = useQuery({
    queryKey: ["ce-status"],
    queryFn: fetchStatus,
    refetchInterval: 5000,
  })

  const modelId = presentationConfig.modelId
  const releaseReady =
    health.data?.package_inference === true &&
    (status.data?.models.some((m) => m.id === modelId) ?? false) &&
    status.data?.ready === true

  const patientsQuery = useQuery({
    queryKey: ["ce-patients", modelId],
    queryFn: () => fetchPatients(modelId),
    enabled: releaseReady,
  })

  const patientQuery = useQuery({
    queryKey: ["ce-patient", modelId, patientId],
    queryFn: () => fetchPatient(modelId, patientId),
    enabled: releaseReady && !!patientId,
  })

  const visits = patientQuery.data?.visits ?? []
  const safeStart = Math.min(
    Math.max(0, startIndex),
    Math.max(0, visits.length - 1),
  )

  const latentQuery = useQuery({
    queryKey: ["ce-latent", modelId, patientId, safeStart],
    queryFn: () =>
      fetchForecast({
        model_id: modelId,
        patient_id: patientId,
        start_index: safeStart,
        mode: "simulation",
        horizon: 1,
        interval_days: presentationConfig.intervalDays,
        modality: "none",
        dose_intensity: 0,
        interval_method: presentationConfig.intervalMethod,
      }),
    enabled: releaseReady && visits.length > 0,
  })

  useEffect(() => {
    writePersisted({
      patientId,
      startIndex: safeStart,
      feature,
      scene,
    })
  }, [patientId, safeStart, feature, scene])

  useEffect(() => {
    const next = new URLSearchParams(params)
    if (presentationMode) next.set("mode", "presentation")
    else next.delete("mode")
    next.set("scene", scene)
    setParams(next, { replace: true })
    // Intentionally sync URL from state, not the reverse on every params change.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scene, presentationMode])

  const setScene = useCallback((next: ClinicalScene) => {
    setSceneState(next)
  }, [])

  const setPatientId = useCallback((id: string) => {
    setPatientIdState(id)
  }, [])

  const setStartIndex = useCallback((index: number) => {
    setStartIndexState(index)
  }, [])

  const setFeature = useCallback((key: FeatureKey) => {
    setFeatureState(key)
  }, [])

  const refresh = useCallback(() => {
    void health.refetch()
    void status.refetch()
    void patientsQuery.refetch()
    void patientQuery.refetch()
    void latentQuery.refetch()
  }, [health, status, patientsQuery, patientQuery, latentQuery])

  const error =
    (!releaseReady &&
      (health.data?.package_error ||
        (!health.isPending && health.data?.package_inference === false
          ? "正式发布模型未加载。请确认 Studio 后端已挂载 package_engine。"
          : null))) ||
    (health.error && String(health.error)) ||
    (status.error && String(status.error)) ||
    (patientsQuery.error && String(patientsQuery.error)) ||
    (patientQuery.error && String(patientQuery.error)) ||
    (latentQuery.error && String(latentQuery.error)) ||
    null

  const value: ClinicalContextValue = {
    scene,
    setScene,
    patientId,
    setPatientId,
    startIndex: safeStart,
    setStartIndex,
    feature,
    setFeature,
    presentationMode,
    setPresentationMode,
    modelId,
    modelLabel: presentationConfig.modelLabel,
    modelVersion:
      latentQuery.data?.model_version ??
      health.data?.release ??
      presentationConfig.modelVersion,
    packageReady: releaseReady,
    connected: health.data?.status === "ok",
    patients: patientsQuery.data?.patients ?? [],
    visits,
    currentVisit: visits[safeStart] ?? null,
    latent: latentQuery.data?.initial_latent ?? null,
    forecast: latentQuery.data ?? null,
    loading:
      health.isPending ||
      status.isPending ||
      (releaseReady && (patientsQuery.isPending || patientQuery.isPending)) ||
      (releaseReady && visits.length > 0 && latentQuery.isPending),
    error,
    refresh,
  }

  return (
    <ClinicalContext.Provider value={value}>{children}</ClinicalContext.Provider>
  )
}

export function useClinical() {
  const ctx = useContext(ClinicalContext)
  if (!ctx) throw new Error("useClinical must be used within ClinicalProvider")
  return ctx
}

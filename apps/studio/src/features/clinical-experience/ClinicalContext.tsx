import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react"
import { useSearchParams } from "react-router-dom"

import { getDataProvider } from "./data/provider"
import { ANCHOR, PATIENT_ID } from "./mock/mock-provider"
import type { DemoPatientMeta, ScenarioDef } from "./mock/types"
import { presentationConfig } from "./presentation/presentation-config"
import type { ClinicalScene, FeatureKey, Forecast, Visit } from "./types"
import { SCENE_META } from "./types"

type ClinicalContextValue = {
  scene: ClinicalScene
  setScene: (scene: ClinicalScene) => void
  patientId: string
  startIndex: number
  setStartIndex: (index: number) => void
  feature: FeatureKey
  setFeature: (key: FeatureKey) => void
  presentationMode: boolean
  setPresentationMode: (on: boolean) => void
  hideChrome: boolean
  setHideChrome: (on: boolean) => void
  autoPlay: boolean
  setAutoPlay: (on: boolean) => void
  playing: boolean
  setPlaying: (on: boolean) => void
  speed: 0.5 | 1 | 2
  setSpeed: (s: 0.5 | 1 | 2) => void
  playhead: number
  setPlayhead: (n: number) => void
  horizon: number
  setHorizon: (n: number) => void
  intervalDays: number
  setIntervalDays: (n: number) => void
  intervalMethod: "gaussian" | "conformal"
  setIntervalMethod: (m: "gaussian" | "conformal") => void
  modality: string
  setModality: (m: string) => void
  dose: number
  setDose: (d: number) => void
  overlayView: boolean
  setOverlayView: (on: boolean) => void
  showBands: boolean
  setShowBands: (on: boolean) => void
  revealCount: number
  revealNext: () => void
  resetReveal: () => void
  resetAll: () => void
  nextScene: () => void
  prevScene: () => void
  meta: DemoPatientMeta | null
  visits: Visit[]
  latents: number[][]
  currentVisit: Visit | null
  currentLatent: number[] | null
  forecast: Forecast | null
  scenarioForecasts: { scenario: ScenarioDef; forecast: Forecast }[]
  scenarios: ScenarioDef[]
  followUps: Visit[]
  followUpLatents: number[][]
  revealedVisits: Visit[]
  loading: boolean
  error: string | null
  dataMode: "mock" | "live"
  disclaimer: string
  modelVersion: string
}

const ClinicalContext = createContext<ClinicalContextValue | null>(null)

function sceneFromParam(value: string | null): ClinicalScene | null {
  if (!value) return null
  return SCENE_META.some((s) => s.id === value) ? (value as ClinicalScene) : null
}

export function ClinicalProvider({ children }: { children: ReactNode }) {
  const [params, setParams] = useSearchParams()
  const provider = getDataProvider()
  const bundle = provider.getBundle(PATIENT_ID)

  const [scene, setSceneState] = useState<ClinicalScene>(
    sceneFromParam(params.get("scene")) ?? "journey",
  )
  const [startIndex, setStartIndexState] = useState(bundle.anchorIndex)
  const [feature, setFeature] = useState<FeatureKey>(
    presentationConfig.defaultFeature,
  )
  const [presentationMode, setPresentationMode] = useState(
    params.get("mode") === "presentation",
  )
  const [hideChrome, setHideChrome] = useState(false)
  const [autoPlay, setAutoPlay] = useState(false)
  const [playing, setPlaying] = useState(false)
  const [speed, setSpeed] = useState<0.5 | 1 | 2>(1)
  const [playhead, setPlayhead] = useState(0)
  const [horizon, setHorizon] = useState<number>(presentationConfig.horizon)
  const [intervalDays, setIntervalDays] = useState<number>(
    presentationConfig.intervalDays,
  )
  const [intervalMethod, setIntervalMethod] = useState<
    "gaussian" | "conformal"
  >(presentationConfig.intervalMethod)
  const [modality, setModality] = useState("none")
  const [dose, setDose] = useState(1)
  const [overlayView, setOverlayView] = useState(true)
  const [showBands, setShowBands] = useState(true)
  const [revealCount, setRevealCount] = useState(0)

  const sceneTimer = useRef<number | null>(null)

  const setScene = useCallback(
    (next: ClinicalScene) => {
      setSceneState(next)
      setPlayhead(0)
      setPlaying(false)
      const nextParams = new URLSearchParams(params)
      nextParams.set("scene", next)
      if (presentationMode) nextParams.set("mode", "presentation")
      setParams(nextParams, { replace: true })
    },
    [params, presentationMode, setParams],
  )

  const setStartIndex = useCallback((index: number) => {
    setStartIndexState(index)
    setPlayhead(0)
  }, [])

  const visits = bundle.visits
  const latents = bundle.latents
  const followUps = bundle.followUps
  const followUpLatents = bundle.followUpLatents
  const scenarios = bundle.scenarios

  const revealedVisits = useMemo(
    () => followUps.slice(0, revealCount),
    [followUps, revealCount],
  )

  const [forecastState, setForecastState] = useState<Forecast | null>(null)
  const [scenarioForecasts, setScenarioForecasts] = useState<
    { scenario: ScenarioDef; forecast: Forecast }[]
  >([])

  useEffect(() => {
    let cancelled = false
    void (async () => {
      const primary = await provider.getForecast({
        patient_id: PATIENT_ID,
        start_index: startIndex,
        horizon,
        interval_days: intervalDays,
        modality,
        dose_intensity: dose,
        interval_method: intervalMethod,
      })
      const others = await Promise.all(
        scenarios.map(async (scenario) => ({
          scenario,
          forecast: await provider.getForecast({
            patient_id: PATIENT_ID,
            start_index: startIndex,
            horizon,
            interval_days: intervalDays,
            modality: scenario.modality,
            dose_intensity: scenario.dose,
            interval_method: intervalMethod,
          }),
        })),
      )
      if (!cancelled) {
        setForecastState(primary)
        setScenarioForecasts(others)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [
    provider,
    startIndex,
    horizon,
    intervalDays,
    modality,
    dose,
    intervalMethod,
    scenarios,
  ])

  // Local playback ticker (visit index or prediction step depending on scene)
  useEffect(() => {
    if (!playing) return
    const ms = 900 / speed
    const id = window.setInterval(() => {
      setPlayhead((h) => h + 1)
    }, ms)
    return () => window.clearInterval(id)
  }, [playing, speed])

  // Auto presentation scene carousel
  useEffect(() => {
    if (!autoPlay || !presentationMode) {
      if (sceneTimer.current) window.clearTimeout(sceneTimer.current)
      return
    }
    const duration = presentationConfig.sceneDurationsMs[scene]
    setPlaying(true)
    sceneTimer.current = window.setTimeout(() => {
      const order = presentationConfig.sceneOrder
      const idx = order.indexOf(scene)
      const next = order[(idx + 1) % order.length]
      setScene(next)
      if (idx === order.length - 1) {
        // loop
      }
    }, duration / speed)
    return () => {
      if (sceneTimer.current) window.clearTimeout(sceneTimer.current)
    }
  }, [autoPlay, presentationMode, scene, speed, setScene])

  const nextScene = useCallback(() => {
    const order = presentationConfig.sceneOrder
    const idx = order.indexOf(scene)
    setScene(order[(idx + 1) % order.length])
  }, [scene, setScene])

  const prevScene = useCallback(() => {
    const order = presentationConfig.sceneOrder
    const idx = order.indexOf(scene)
    setScene(order[(idx - 1 + order.length) % order.length])
  }, [scene, setScene])

  const revealNext = useCallback(() => {
    setRevealCount((c) => Math.min(followUps.length, c + 1))
  }, [followUps.length])

  const resetReveal = useCallback(() => setRevealCount(0), [])

  const resetAll = useCallback(() => {
    setStartIndexState(ANCHOR)
    setPlayhead(0)
    setPlaying(false)
    setRevealCount(0)
    setHorizon(presentationConfig.horizon)
    setIntervalDays(presentationConfig.intervalDays)
    setIntervalMethod(presentationConfig.intervalMethod)
    setModality("none")
    setFeature(presentationConfig.defaultFeature)
    setScene("journey")
  }, [setScene])

  const currentVisit = visits[startIndex] ?? null
  const currentLatent = latents[startIndex] ?? null

  const value: ClinicalContextValue = {
    scene,
    setScene,
    patientId: PATIENT_ID,
    startIndex,
    setStartIndex,
    feature,
    setFeature,
    presentationMode,
    setPresentationMode: (on) => {
      setPresentationMode(on)
      const nextParams = new URLSearchParams(params)
      if (on) nextParams.set("mode", "presentation")
      else nextParams.delete("mode")
      setParams(nextParams, { replace: true })
    },
    hideChrome,
    setHideChrome,
    autoPlay,
    setAutoPlay,
    playing,
    setPlaying,
    speed,
    setSpeed,
    playhead,
    setPlayhead,
    horizon,
    setHorizon,
    intervalDays,
    setIntervalDays,
    intervalMethod,
    setIntervalMethod,
    modality,
    setModality,
    dose,
    setDose,
    overlayView,
    setOverlayView,
    showBands,
    setShowBands,
    revealCount,
    revealNext,
    resetReveal,
    resetAll,
    nextScene,
    prevScene,
    meta: bundle.meta,
    visits,
    latents,
    currentVisit,
    currentLatent,
    forecast: forecastState,
    scenarioForecasts,
    scenarios,
    followUps,
    followUpLatents,
    revealedVisits,
    loading: !forecastState,
    error: null,
    dataMode: "mock",
    disclaimer: bundle.disclaimer,
    modelVersion: presentationConfig.modelVersion,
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

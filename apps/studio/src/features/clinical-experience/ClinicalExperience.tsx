import { useMemo } from "react"
import { useSearchParams } from "react-router-dom"

import type { ClinicalScene } from "./types"

/**
 * Stitch HTML shell for both product surfaces:
 * - clinical: 全病程随访 CIS
 * - demo: narrative Clinical Experience (01–05)
 */
const STITCH_SCENES: Record<ClinicalScene, string> = {
  journey: "/stitch-mwm/01-patient-journey/PatientJourney.html",
  evolution: "/stitch-mwm/02-disease-evolution/DiseaseEvolution.html",
  prediction: "/stitch-mwm/03-future-prediction/FuturePrediction.html",
  simulation: "/stitch-mwm/04-treatment-simulation/TreatmentSimulation.html",
  update: "/stitch-mwm/05-digital-twin-update/DigitalTwinUpdate.html",
}

type Workspace = "clinical" | "demo"

type Props = {
  /** Route-level shell: clinical CIS vs demo presentation */
  workspace?: Workspace
}

function resolveScene(
  raw: string | null,
  workspace: Workspace,
): ClinicalScene {
  if (raw && raw in STITCH_SCENES) return raw as ClinicalScene
  return workspace === "demo" ? "journey" : "update"
}

export default function ClinicalExperience({
  workspace = "clinical",
}: Props) {
  const [params] = useSearchParams()
  const scene = resolveScene(params.get("scene"), workspace)

  const src = useMemo(() => {
    const url = new URL(STITCH_SCENES[scene], window.location.origin)
    url.searchParams.set("ws", workspace)
    const cis = params.get("cis")
    if (cis) url.searchParams.set("cis", cis)
    return `${url.pathname}${url.search}`
  }, [scene, workspace, params])

  const title =
    workspace === "demo"
      ? "TSD · MWM 1.0 — Clinical Experience"
      : "TSD · MWM 1.0 — 全病程随访系统"

  return (
    <iframe
      title={title}
      src={src}
      style={{
        position: "fixed",
        inset: 0,
        width: "100%",
        height: "100%",
        border: 0,
        margin: 0,
        padding: 0,
        background: "#F5F5F7",
      }}
    />
  )
}

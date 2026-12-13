import { useMemo } from "react"
import { useSearchParams } from "react-router-dom"

import type { ClinicalScene } from "./types"

/**
 * Clinical Experience presentation shell.
 * Serves the Stitch export pixel-faithfully (HTML + assets under /stitch-mwm).
 * Keep the Design. Animate the Science — visual source of truth is Stitch HTML.
 */
const STITCH_SCENES: Record<ClinicalScene, string> = {
  journey: "/stitch-mwm/01-patient-journey/PatientJourney.html",
  evolution: "/stitch-mwm/02-disease-evolution/DiseaseEvolution.html",
  prediction: "/stitch-mwm/03-future-prediction/FuturePrediction.html",
  simulation: "/stitch-mwm/04-treatment-simulation/TreatmentSimulation.html",
  update: "/stitch-mwm/05-digital-twin-update/DigitalTwinUpdate.html",
}

function resolveScene(raw: string | null): ClinicalScene {
  if (raw && raw in STITCH_SCENES) return raw as ClinicalScene
  return "journey"
}

export default function ClinicalExperience() {
  const [params] = useSearchParams()
  const scene = resolveScene(params.get("scene"))
  const src = useMemo(() => STITCH_SCENES[scene], [scene])

  return (
    <iframe
      title="TSD · MWM 1.0 — Clinical Experience"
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

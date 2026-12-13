import "./clinical-experience.css"

import { ClinicalProvider, useClinical } from "./ClinicalContext"
import ClinicalLayout from "./ClinicalLayout"
import PatientJourney from "./scenes/PatientJourney"
import { SCENE_META } from "./types"

function SceneRouter() {
  const { scene } = useClinical()
  const meta = SCENE_META.find((s) => s.id === scene)

  if (scene === "journey") return <PatientJourney />

  return (
    <div className="ce-placeholder ce-panel">
      <div>
        <p className="ce-eyebrow">{meta?.en}</p>
        <h2 className="ce-title-en mt-2">{meta?.en}</h2>
        <p className="ce-title-zh">{meta?.zh}</p>
        <p className="mt-4 text-sm" style={{ color: "var(--ce-muted)" }}>
          Phase 1 delivers the application shell and Patient Journey.
          This scene will arrive in a later phase with live model inference.
        </p>
      </div>
    </div>
  )
}

export default function ClinicalExperience() {
  return (
    <div className="clinical-experience">
      <ClinicalProvider>
        <ClinicalLayout>
          <SceneRouter />
        </ClinicalLayout>
      </ClinicalProvider>
    </div>
  )
}

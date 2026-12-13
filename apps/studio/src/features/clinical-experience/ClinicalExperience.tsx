import "./clinical-experience.css"

import { ClinicalProvider, useClinical } from "./ClinicalContext"
import ClinicalLayout from "./ClinicalLayout"
import DiseaseEvolution from "./scenes/DiseaseEvolution"
import DigitalTwinUpdate from "./scenes/DigitalTwinUpdate"
import FuturePrediction from "./scenes/FuturePrediction"
import PatientJourney from "./scenes/PatientJourney"
import TreatmentSimulation from "./scenes/TreatmentSimulation"
import { SCENE_META } from "./types"

function SceneRouter() {
  const { scene } = useClinical()
  switch (scene) {
    case "journey":
      return <PatientJourney />
    case "evolution":
      return <DiseaseEvolution />
    case "prediction":
      return <FuturePrediction />
    case "simulation":
      return <TreatmentSimulation />
    case "update":
      return <DigitalTwinUpdate />
    default: {
      const meta = SCENE_META.find((s) => s.id === scene)
      return (
        <div className="ce-placeholder">
          <h2>{meta?.en}</h2>
        </div>
      )
    }
  }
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

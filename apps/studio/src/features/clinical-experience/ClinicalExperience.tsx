/**
 * Clinical Experience Phase 1 presentation shell.
 * Serves the Stitch export pixel-faithfully (HTML + assets under /stitch-mwm).
 * Live model inference scenes can replace individual screens later without
 * changing the visual system.
 */
export default function ClinicalExperience() {
  return (
    <iframe
      title="TSD · MWM 1.0 — Clinical Experience"
      src="/stitch-mwm/01-patient-journey/PatientJourney.html"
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

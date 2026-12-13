import { useClinical } from "../ClinicalContext"
import ClinicalMetricGrid from "../components/ClinicalMetricGrid"
import ClinicalTimeline from "../components/ClinicalTimeline"
import DigitalHuman from "../components/DigitalHuman"
import LatentStateMatrix from "../components/LatentStateMatrix"
import { presentationConfig } from "../presentation/presentation-config"
import { FEATURE_KEYS } from "../types"

export default function PatientJourney() {
  const {
    visits,
    startIndex,
    setStartIndex,
    currentVisit,
    patientId,
    feature,
    setFeature,
    latent,
    loading,
    error,
    patients,
    setPatientId,
    presentationMode,
  } = useClinical()

  if (error) {
    return <div className="ce-error">{error}</div>
  }

  if (loading && visits.length === 0) {
    return (
      <div className="ce-placeholder">
        <p>Loading synthetic patient course…</p>
      </div>
    )
  }

  const observed = currentVisit
    ? FEATURE_KEYS.filter((k) => currentVisit.features[k] != null).length
    : 0
  const treatments = visits
    .flatMap((v) => v.treatments)
    .filter((t) => t && t !== "none")
  const uniqueTreatments = [...new Set(treatments)]
  const firstDay = visits[0]?.day ?? 0
  const lastDay = visits.at(-1)?.day ?? 0

  return (
    <div className="ce-journey">
      <div className="ce-journey-grid">
        <div className="ce-col ce-reveal ce-reveal-1">
          <div className="ce-panel p-4">
            <p className="ce-eyebrow">Patient Profile</p>
            <h2 className="ce-title-en">Patient Journey</h2>
            <p className="ce-title-zh">患者全病程画像</p>

            {!presentationMode && (
              <label className="mt-4 block text-xs" style={{ color: "var(--ce-muted)" }}>
                Demo patient
                <select
                  className="mt-1 w-full rounded-lg border px-2 py-1.5 text-sm"
                  style={{ borderColor: "var(--ce-border)" }}
                  value={patientId}
                  onChange={(e) => setPatientId(e.target.value)}
                >
                  {(patients.length
                    ? patients.filter((p) =>
                        (presentationConfig.demoPatientIds as readonly string[]).includes(
                          p.patient_id,
                        ),
                      )
                    : []
                  ).map((p) => (
                    <option key={p.patient_id} value={p.patient_id}>
                      {p.patient_id} · {p.visits} visits
                    </option>
                  ))}
                </select>
              </label>
            )}

            <dl className="mt-4 space-y-2 text-sm">
              <div className="flex justify-between gap-3">
                <dt style={{ color: "var(--ce-muted)" }}>Patient ID</dt>
                <dd className="font-medium">{patientId}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt style={{ color: "var(--ce-muted)" }}>Disease</dt>
                <dd className="font-medium">HCC · Synthetic</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt style={{ color: "var(--ce-muted)" }}>Visits</dt>
                <dd className="font-medium">{visits.length}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt style={{ color: "var(--ce-muted)" }}>First / Latest</dt>
                <dd className="font-medium">
                  D{Math.round(firstDay)} → D{Math.round(lastDay)}
                </dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt style={{ color: "var(--ce-muted)" }}>Treatments</dt>
                <dd className="font-medium text-right">
                  {uniqueTreatments.length
                    ? uniqueTreatments.join(", ")
                    : "none"}
                </dd>
              </div>
            </dl>

            <p className="mt-4 text-[11px]" style={{ color: "var(--ce-faint)" }}>
              Fields shown above exist in the synthetic trajectory payload.
              Age / sex / staging are not invented when absent from model input.
            </p>
          </div>

          <div className="ce-panel p-4 ce-scroll flex-1">
            <p className="ce-eyebrow">Visit Events</p>
            <p className="text-sm font-medium mb-3">历史访视与治疗</p>
            <ul className="space-y-2 text-xs">
              {visits.map((visit) => {
                const tx = visit.treatments.filter((t) => t && t !== "none")
                return (
                  <li
                    key={visit.index}
                    className="flex items-start justify-between gap-2 border-b pb-2"
                    style={{ borderColor: "var(--ce-border)" }}
                  >
                    <button
                      type="button"
                      className="text-left"
                      onClick={() => setStartIndex(visit.index)}
                      style={{
                        color:
                          visit.index === startIndex
                            ? "var(--ce-brand)"
                            : "inherit",
                      }}
                    >
                      <div className="font-medium">
                        Visit {visit.index + 1} · Day {Math.round(visit.day)}
                      </div>
                      <div style={{ color: "var(--ce-muted)" }}>
                        {tx.length ? tx.join(", ") : "Observation only"}
                      </div>
                    </button>
                    <span style={{ color: "var(--ce-faint)" }}>
                      {
                        FEATURE_KEYS.filter((k) => visit.features[k] != null)
                          .length
                      }
                      /10
                    </span>
                  </li>
                )
              })}
            </ul>
          </div>
        </div>

        <div className="ce-col">
          <div className="ce-reveal ce-reveal-2 flex-1 min-h-0">
            <DigitalHuman
              day={currentVisit ? Math.round(currentVisit.day) : null}
              observed={observed}
              total={FEATURE_KEYS.length}
            />
          </div>
          <div className="ce-panel p-4 ce-reveal ce-reveal-2">
            <p className="ce-eyebrow">Current State</p>
            <p className="text-sm font-medium">当前观测时间 · 预测起点</p>
            <div className="mt-2 flex gap-6 text-sm">
              <div>
                <div style={{ color: "var(--ce-muted)" }}>Anchor visit</div>
                <div className="text-lg font-semibold">V{startIndex + 1}</div>
              </div>
              <div>
                <div style={{ color: "var(--ce-muted)" }}>Course day</div>
                <div className="text-lg font-semibold">
                  {currentVisit ? Math.round(currentVisit.day) : "—"}
                </div>
              </div>
              <div>
                <div style={{ color: "var(--ce-muted)" }}>Completeness</div>
                <div className="text-lg font-semibold">
                  {observed}/{FEATURE_KEYS.length}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="ce-col min-h-0">
          <div className="ce-reveal ce-reveal-4 flex-1 min-h-0">
            <ClinicalMetricGrid
              visits={visits}
              startIndex={startIndex}
              active={feature}
              onSelect={setFeature}
            />
          </div>
          <div className="ce-panel p-4 ce-reveal ce-reveal-5">
            <p className="ce-eyebrow">Latent Encoding</p>
            <p className="text-sm font-medium mb-3">128-D Patient State</p>
            <LatentStateMatrix values={latent} loading={loading && !latent} />
          </div>
        </div>
      </div>

      <div className="ce-reveal ce-reveal-3">
        <ClinicalTimeline
          visits={visits}
          startIndex={startIndex}
          onSelect={setStartIndex}
        />
      </div>
    </div>
  )
}

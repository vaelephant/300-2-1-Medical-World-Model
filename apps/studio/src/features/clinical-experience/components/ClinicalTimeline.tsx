import type { Visit } from "../types"

type Props = {
  visits: Visit[]
  startIndex: number
  onSelect: (index: number) => void
}

export default function ClinicalTimeline({
  visits,
  startIndex,
  onSelect,
}: Props) {
  return (
    <section className="ce-htimeline">
      <div className="ce-htimeline-head">
        <div className="title">
          <h3>Longitudinal Patient Timeline</h3>
          <span className="ce-mono" style={{ color: "var(--ce-variant)" }}>
            Historical Observations · Treatment Events · Current State t₀
          </span>
        </div>
        <div className="ce-legend">
          <span>
            <i className="o" /> Observation
          </span>
          <span>
            <i className="t" /> Treatment
          </span>
          <span>
            <i className="c" /> Current State t₀
          </span>
        </div>
      </div>

      <div className="ce-track">
        {visits.map((visit) => {
          const tx = visit.treatments.some((t) => t && t !== "none")
          return (
            <button
              key={visit.index}
              type="button"
              className="ce-hnode"
              data-active={visit.index === startIndex}
              data-tx={tx}
              onClick={() => onSelect(visit.index)}
              title={`V${visit.index + 1} · Day ${Math.round(visit.day)}`}
            >
              <div className="dot" />
              <div className="lab">
                {visit.index === startIndex
                  ? `t₀ · D${Math.round(visit.day)}`
                  : `D${Math.round(visit.day)}`}
              </div>
            </button>
          )
        })}
      </div>
    </section>
  )
}

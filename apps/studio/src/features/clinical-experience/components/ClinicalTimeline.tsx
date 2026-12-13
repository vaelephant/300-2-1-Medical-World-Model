import type { Visit } from "../types"
import { FEATURE_KEYS } from "../types"

type Props = {
  visits: Visit[]
  startIndex: number
  onSelect: (index: number) => void
}

function observedCount(visit: Visit) {
  return FEATURE_KEYS.filter((k) => visit.features[k] != null).length
}

export default function ClinicalTimeline({
  visits,
  startIndex,
  onSelect,
}: Props) {
  return (
    <div className="ce-panel">
      <div className="flex items-center justify-between px-4 pt-3">
        <div>
          <p className="ce-eyebrow">Course Timeline</p>
          <p className="text-sm font-medium">全病程时间轴</p>
        </div>
        <span className="text-[11px]" style={{ color: "var(--ce-faint)" }}>
          History · Current · Future
        </span>
      </div>
      <div className="ce-timeline">
        {visits.map((visit) => {
          const active = visit.index === startIndex
          const future = visit.index > startIndex
          const observed = observedCount(visit)
          const missing = FEATURE_KEYS.length - observed
          const treatments = visit.treatments.filter((t) => t && t !== "none")
          return (
            <button
              key={visit.index}
              type="button"
              className="ce-visit-chip"
              data-active={active}
              data-future={future}
              onClick={() => onSelect(visit.index)}
            >
              <div className="text-[10px]" style={{ color: "var(--ce-faint)" }}>
                V{visit.index + 1} · Day {Math.round(visit.day)}
              </div>
              <div className="mt-1 text-xs font-medium">
                {observed}/{FEATURE_KEYS.length} observed
              </div>
              <div
                className="mt-1 text-[10px] truncate"
                style={{ color: "var(--ce-muted)" }}
              >
                {treatments.length
                  ? treatments.join(", ")
                  : "No treatment event"}
              </div>
              {missing > 0 && (
                <div
                  className="mt-1 text-[10px]"
                  style={{ color: "var(--ce-history)" }}
                >
                  Missing {missing}
                </div>
              )}
            </button>
          )
        })}
      </div>
    </div>
  )
}

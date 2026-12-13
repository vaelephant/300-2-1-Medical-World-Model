import humanImage from "../../../../../front/public/world-model/digital-human-fullbody.png"

type Props = {
  day: number | null
  observed: number
  total: number
}

export default function DigitalHuman({ day, observed, total }: Props) {
  return (
    <div className="ce-human-wrap ce-panel" style={{ minHeight: 280 }}>
      <img
        src={humanImage}
        alt="Digital human schematic highlighting liver region"
        className="ce-human"
        draggable={false}
      />
      <div className="ce-liver-mark" aria-hidden />
      <div
        className="flex justify-between text-[11px]"
        style={{
          color: "var(--ce-muted)",
          position: "absolute",
          left: "1rem",
          right: "1rem",
          bottom: "1rem",
        }}
      >
        <span>Current observation · Day {day ?? "—"}</span>
        <span>
          Observed {observed}/{total}
        </span>
      </div>
    </div>
  )
}

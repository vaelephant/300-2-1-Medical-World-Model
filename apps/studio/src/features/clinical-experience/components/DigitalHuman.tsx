type Props = {
  day: number | null
}

export default function DigitalHuman({ day }: Props) {
  return (
    <section className="ce-panel ce-anatomy">
      <header className="ce-panel-head" style={{ borderBottom: 0, paddingBottom: 0 }}>
        <div>
          <h2>Anatomical Digital Twin</h2>
          <p className="sub">Hepatic target organ state · Coronal reference</p>
        </div>
        <span className="ce-mono" style={{ color: "var(--ce-variant)" }}>
          ANT · Day {day ?? "—"}
        </span>
      </header>

      <div className="ce-anatomy-stage">
        <img
          src="/clinical-experience/anatomical-twin.png"
          alt="Scientific anatomical torso with hepatic region highlighted"
          draggable={false}
        />
        <svg viewBox="0 0 400 500" aria-hidden>
          <circle cx="176" cy="242" r="3" fill="#D92D35" />
          <polyline
            points="176,242 118,224 44,224"
            fill="none"
            stroke="#171717"
            strokeWidth="0.9"
          />
          <text
            x="44"
            y="218"
            fill="#171717"
            fontFamily="Inter, sans-serif"
            fontSize="10"
            fontWeight="500"
          >
            Hepatic Parenchyma
          </text>
          <text
            x="44"
            y="236"
            fill="#707070"
            fontFamily="Source Code Pro, monospace"
            fontSize="9"
          >
            TARGET ORGAN · LIVER
          </text>

          <circle cx="204" cy="252" r="2.5" fill="#171717" />
          <polyline
            points="204,252 276,238 352,238"
            fill="none"
            stroke="#707070"
            strokeWidth="0.9"
          />
          <text
            x="352"
            y="232"
            textAnchor="end"
            fill="#171717"
            fontFamily="Inter, sans-serif"
            fontSize="10"
            fontWeight="500"
          >
            Portal Venous Axis
          </text>
          <text
            x="352"
            y="250"
            textAnchor="end"
            fill="#707070"
            fontFamily="Source Code Pro, monospace"
            fontSize="9"
          >
            VASCULAR REFERENCE
          </text>

          <circle cx="195" cy="268" r="2.5" fill="#707070" />
          <polyline
            points="195,268 126,296 44,296"
            fill="none"
            stroke="#A3A3A3"
            strokeWidth="0.9"
            strokeDasharray="3 2"
          />
          <text
            x="44"
            y="290"
            fill="#171717"
            fontFamily="Inter, sans-serif"
            fontSize="10"
            fontWeight="500"
          >
            Biliary & Metabolic Axis
          </text>
          <text
            x="44"
            y="308"
            fill="#707070"
            fontFamily="Source Code Pro, monospace"
            fontSize="9"
          >
            SYNTHETIC RESERVE
          </text>
        </svg>
      </div>

      <footer className="ce-anatomy-foot">
        <span>Anatomical reference only · No localized lesion inference</span>
        <span className="ce-mono">COUINAUD I–VIII</span>
      </footer>
    </section>
  )
}

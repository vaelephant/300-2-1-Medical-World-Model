type Props = {
  values: number[] | null
  loading?: boolean
  title?: string
}

export default function LatentStateMatrix({
  values,
  loading,
  title = "Patient State Encoding",
}: Props) {
  if (loading) {
    return (
      <p className="ce-mono" style={{ color: "var(--ce-variant)" }}>
        Encoding patient state…
      </p>
    )
  }

  if (!values || values.length !== 128) {
    return (
      <p className="ce-mono" style={{ color: "var(--ce-medical-red)" }}>
        Latent unavailable.
      </p>
    )
  }

  const norm = Math.sqrt(values.reduce((s, v) => s + v * v, 0))
  const scale = Math.max(1e-6, ...values.map((v) => Math.abs(v)))

  return (
    <div className="ce-latent">
      <div className="ce-latent-head">
        <div>
          <span
            style={{ fontSize: 14, fontWeight: 600, letterSpacing: "-0.1px" }}
          >
            {title}
          </span>
          <span
            className="ce-mono"
            style={{ marginLeft: 8, color: "var(--ce-variant)" }}
          >
            16 × 8 Matrix · z ∈ ℝ¹²⁸
          </span>
        </div>
        <span className="ce-mono" style={{ color: "var(--ce-variant)" }}>
          ‖z‖₂ = {norm.toFixed(2)}
        </span>
      </div>

      <div
        className="ce-matrix"
        role="img"
        aria-label="128-dimensional latent state matrix"
      >
        {values.map((v, i) => {
          const t = (v / scale + 1) / 2
          let bg: string
          if (t > 0.72) bg = "#D92D35"
          else if (t > 0.55) bg = "#A1A1AA"
          else if (t > 0.4) bg = "#E5E5E5"
          else bg = "#FFFFFF"
          return (
            <div
              key={i}
              className="ce-matrix-cell"
              title={`z[${i}] = ${v.toFixed(4)}`}
              style={{
                background: bg,
                border: bg === "#FFFFFF" ? "1px solid #E5E5E5" : undefined,
              }}
            />
          )
        })}
      </div>

      <div className="ce-latent-legend">
        <span>dim[0..127] · Neural state embedding · Mock</span>
        <div className="scale">
          <span>−2.0</span>
          <span
            className="swatch"
            style={{ background: "#fff", border: "1px solid #E5E5E5" }}
          />
          <span className="swatch" style={{ background: "#A1A1AA" }} />
          <span className="swatch" style={{ background: "#D92D35" }} />
          <span>+2.0</span>
        </div>
      </div>
    </div>
  )
}

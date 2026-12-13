type Props = {
  values: number[] | null
  loading?: boolean
}

export default function LatentStateMatrix({ values, loading }: Props) {
  if (loading) {
    return (
      <p className="text-xs" style={{ color: "var(--ce-muted)" }}>
        Encoding patient state…
      </p>
    )
  }

  if (!values || values.length !== 128) {
    return (
      <p className="text-xs" style={{ color: "var(--ce-brand)" }}>
        隐状态不可用 — 需要正式模型编码结果。
      </p>
    )
  }

  const scale = Math.max(1e-6, ...values.map((v) => Math.abs(v)))

  return (
    <div>
      <div className="ce-matrix" role="img" aria-label="128-dimensional latent state matrix">
        {values.map((v, i) => {
          const t = (v / scale + 1) / 2
          const lightness = 92 - t * 55
          return (
            <div
              key={i}
              className="ce-matrix-cell"
              title={`z[${i}] = ${v.toFixed(4)}`}
              style={{
                background: `hsl(0 0% ${lightness}%)`,
              }}
            />
          )
        })}
      </div>
      <p className="mt-2 text-[11px]" style={{ color: "var(--ce-faint)" }}>
        16 × 8 · 正式模型编码 · 统一尺度 ±{scale.toFixed(3)}
      </p>
    </div>
  )
}

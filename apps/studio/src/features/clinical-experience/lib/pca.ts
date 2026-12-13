/** Local PCA over latent trajectories (shared Gram / Jacobi), from SimulationPage. */

export type PcaProjection = {
  points: { x: number; y: number }[]
  variance: [number, number]
  mean: number[]
}

export function projectStates(rows: number[][]): PcaProjection | null {
  const n = rows.length
  const d = rows[0]?.length ?? 0
  if (n < 2 || !d || rows.some((r) => r.length !== d || r.some((v) => !Number.isFinite(v)))) {
    return null
  }
  const mean = Array.from(
    { length: d },
    (_, j) => rows.reduce((a, r) => a + r[j], 0) / n,
  )
  const centered = rows.map((r) => r.map((v, j) => v - mean[j]))
  const gram = centered.map((a) =>
    centered.map((b) => a.reduce((sum, v, j) => sum + v * b[j], 0)),
  )
  const vectors: number[][] = Array.from({ length: n }, (_, i) =>
    Array.from({ length: n }, (_, j) => (i === j ? 1 : 0)),
  )
  for (let iter = 0; iter < 100 * n * n; iter++) {
    let p = 0
    let q = 1
    for (let i = 0; i < n; i++) {
      for (let j = i + 1; j < n; j++) {
        if (Math.abs(gram[i][j]) > Math.abs(gram[p][q])) {
          p = i
          q = j
        }
      }
    }
    if (
      Math.abs(gram[p][q]) <=
      1e-12 * Math.max(1, ...gram.map((r, i) => Math.abs(r[i])))
    ) {
      break
    }
    const angle = 0.5 * Math.atan2(2 * gram[p][q], gram[q][q] - gram[p][p])
    const c = Math.cos(angle)
    const s = Math.sin(angle)
    const pp = gram[p][p]
    const qq = gram[q][q]
    const pq = gram[p][q]
    for (let k = 0; k < n; k++) {
      if (k !== p && k !== q) {
        const a = gram[k][p]
        const b = gram[k][q]
        gram[k][p] = gram[p][k] = c * a - s * b
        gram[k][q] = gram[q][k] = s * a + c * b
      }
    }
    gram[p][p] = c * c * pp - 2 * s * c * pq + s * s * qq
    gram[q][q] = s * s * pp + 2 * s * c * pq + c * c * qq
    gram[p][q] = gram[q][p] = 0
    for (let k = 0; k < n; k++) {
      const a = vectors[k][p]
      const b = vectors[k][q]
      vectors[k][p] = c * a - s * b
      vectors[k][q] = s * a + c * b
    }
  }
  const order = Array.from({ length: n }, (_, i) => i).sort(
    (a, b) => gram[b][b] - gram[a][a],
  )
  const eigen = order.map((i) => Math.max(0, gram[i][i]))
  const total = eigen.reduce((a, b) => a + b, 0)
  if (total <= 1e-12) return null
  return {
    points: rows.map((_, i) => ({
      x: vectors[i][order[0]] * Math.sqrt(eigen[0]),
      y: vectors[i][order[1]] * Math.sqrt(eigen[1]),
    })),
    variance: [eigen[0] / total, eigen[1] / total],
    mean,
  }
}

/** Project new vectors by concatenating onto a fixed training set (demo helper). */
export function projectOnto(
  _fit: PcaProjection,
  rows: number[][],
  basisRows: number[][],
): { x: number; y: number }[] | null {
  void _fit
  const all = [...basisRows, ...rows]
  const proj = projectStates(all)
  if (!proj) return null
  return proj.points.slice(basisRows.length)
}

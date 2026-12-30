import { useState, type ReactNode } from "react"
import { useQuery } from "@tanstack/react-query"
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts"
import "./EvaluationOverview.css"

type Metric = { mse: number; baseline_mse: number }
type Model = { overall: Metric; rollout: (Metric & { horizon: number })[] }
type Benchmark = { models: Record<string, Model>; test_patients?: number }
type Coverage = { patient_picp: number | null; mpiw: number | null }
type Pair = { before: Coverage; after: Coverage }
type Calibration = {
  overall: Record<string, Pair>
  rollout: { horizon: number; intervals: Record<string, Pair> }[]
  test_patients?: number
}
type Row = { x: number; [key: string]: number | null }
type Series = { key: string; name: string; color: string; dash?: string }

const red = "#bd303b", ink = "#343539", gray = "#76787f", silver = "#a1a3a9"
const finite = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v)
const percent = (v: unknown) => finite(v) ? (100 * v).toFixed(2) + "%" : "—"
const number = (v: unknown) => finite(v) ? v.toFixed(6) : "—"
const gain = (v?: Metric) => v && finite(v.mse) && finite(v.baseline_mse) && v.baseline_mse > 0
  ? 1 - v.mse / v.baseline_mse : null
const short = (id: string) => id.replace(/^mwm-([a-z])-v(\d)(\d)$/i,
  (_, name: string, major: string, minor: string) => name.toUpperCase() + " v" + major + "." + minor)
const coverageSeries: Series[] = [
  { key: "target", name: "目标覆盖率", color: ink, dash: "5 4" },
  { key: "before", name: "校准前", color: silver },
  { key: "after", name: "校准后", color: red },
]

function useReport<T>(key: string, path: string, preferred: string[]) {
  const [id, select] = useState("")
  const query = useQuery({
    queryKey: [key],
    queryFn: async (): Promise<{ id: string; report: T }[]> => {
      const res = await fetch("/api/v1/training/runs/" + path, { cache: "no-store" })
      if (!res.ok) throw new Error("HTTP " + res.status)
      const body = await res.json()
      if (!Array.isArray(body.reports)) throw new Error("Invalid report list")
      return body.reports
    },
    retry: 1,
  })
  const entries = query.data ?? []
  const entry = id ? entries.find(e => e.id === id)
    : preferred.map(p => entries.find(e => e.id === p)).find(Boolean) ?? entries[0]
  const picker = entries.length > 0 && <select aria-label={key} value={entry?.id ?? ""} onChange={e => select(e.target.value)}>
    {!entry && <option value="">重新选择报告</option>}
    {entries.map(e => <option key={e.id}>{e.id}</option>)}
  </select>
  const status = query.isPending ? "正在读取报告…" : query.isError ? "报告读取失败，请刷新重试" : "暂无可用数据"
  return { report: entry?.report, picker, status, refresh: query.refetch, busy: query.isFetching }
}

function Legend({ items }: { items: Series[] }) {
  return <div className="ev-legend">{items.map(s => <span key={s.key}>
    <svg width="26" height="8" aria-hidden="true"><path d="M0 4H26" stroke={s.color} strokeWidth="2" strokeDasharray={s.dash}/></svg>
    {s.name}</span>)}</div>
}

function Plot({ rows, series, unit, levels = false }: {
  rows: Row[]; series: Series[]; unit?: "coverage" | "gain"; levels?: boolean
}) {
  if (!rows.some(r => series.some(s => s.key !== "target" && finite(r[s.key])))) return <p>缺少分步数据</p>
  return <ResponsiveContainer width="100%" height={202} minWidth={0}>
    <LineChart data={rows} margin={{ left: 0, top: 12, right: 18, bottom: 0 }}>
      <CartesianGrid vertical={false} stroke="var(--ev-line)" />
      <XAxis dataKey="x" type="number" domain={["dataMin","dataMax"]} ticks={rows.map(r => r.x)}
        tickFormatter={v => levels ? v + "%" : "T+" + v} tickMargin={9} tickLine={false} axisLine={false} />
      <YAxis width={49} tickLine={false} axisLine={false} domain={unit === "coverage" ? [0,1] : ["auto","auto"]}
        tickFormatter={v => unit ? +(v * 100).toFixed(2) + "%" : String(+v.toPrecision(3))} />
      <Tooltip labelFormatter={v => levels ? v + "%" : "T+" + v}
        formatter={v => unit ? percent(v) : number(v)}
        contentStyle={{background:"var(--ev-bg)", border:"1px solid var(--ev-line)", borderRadius:8, fontSize:12}} />
      {series.map(s => <Line key={s.key} name={s.name} dataKey={s.key} type="linear"
        stroke={s.color} strokeWidth={s.color === red ? 2.2 : 1.6} strokeDasharray={s.dash}
        dot={s.dash && rows.length > 1 ? false : { r: 2.8, fill:s.color, stroke:"var(--ev-bg)" }}
        isAnimationActive={false} />)}
    </LineChart>
  </ResponsiveContainer>
}

function Figure({ title, children }: { title: string; children: ReactNode }) {
  return <figure><figcaption><span>{title[0]}</span>{title.slice(1)}</figcaption>{children}</figure>
}

export default function EvaluationOverview() {
  const b = useReport<Benchmark>("independent-benchmark", "benchmark/independent", ["mwm-b-independent-v02"])
  const c = useReport<Calibration>("calibration-reports", "calibration/reports", ["mwm-c-v1-01","mwm-c-v01"])
  const [selected, choose] = useState("")
  const [target, setTarget] = useState(90)
  const models = Object.entries(b.report?.models ?? {}).filter(([, m]) => finite(m?.overall?.mse) && Array.isArray(m.rollout))
  const joint = models.find(([id]) => id === "mwm-j-v01")?.[1]
  const uncertainty = models.find(([id]) => id === "mwm-u-v01")?.[1]
  // Only collapse identical point predictions for the displayed metrics.
  const same = joint && uncertainty && joint.overall.mse === uncertainty.overall.mse
    && joint.overall.baseline_mse === uncertainty.overall.baseline_mse
    && joint.rollout.length === uncertainty.rollout.length
    && joint.rollout.every((r,i) => r.horizon === uncertainty.rollout[i].horizon
      && r.mse === uncertainty.rollout[i].mse && r.baseline_mse === uncertainty.rollout[i].baseline_mse)
  const choices = models.filter(([id]) => !same || id !== "mwm-u-v01")
  const active = choices.find(([id]) => id === selected) ?? [...choices].sort((a,b) => a[1].overall.mse - b[1].overall.mse)[0]
  const model = active?.[1]
  const baseline = model?.overall.baseline_mse
  const lines: Series[] = [{key:"base",name:"保持上次值",color:gray,dash:"6 4"},
    ...choices.map(([id], i) => ({
      key:"m"+i, name:same && id === "mwm-j-v01" ? "J / U v0.1" : short(id),
      color:id === active[0] ? red : i % 2 ? ink : silver,
      dash:id === active[0] || i === 1 ? undefined : ["2 3","8 3","8 3 2 3"][i % 3],
    }))]
  const horizons = [...new Set(choices.flatMap(([,m]) => m.rollout.map(r => r.horizon)))].sort((a,b) => a-b)
  const rows = horizons.map(x => {
    const point = model.rollout.find(r => r.horizon === x)
    const row: Row = { x, base:point?.baseline_mse ?? null, gain:gain(point) }
    choices.forEach(([,m],i) => { row["m"+i] = m.rollout.find(r => r.horizon === x)?.mse ?? null })
    return row
  })
  const values = [baseline, ...choices.map(([,m]) => m.overall.mse)]
  const max = Math.max(...values.filter(finite)) || 1
  const levels = Object.keys(c.report?.overall ?? {}).map(Number).filter(finite).sort((a,b) => a-b)
  const level = levels.includes(target) ? target : levels.includes(90) ? 90 : levels[0]
  const overall = c.report?.overall[level]
  const coverage = levels.map(x => {
    const pair = c.report?.overall[x]
    return { x, target:x/100, before:pair?.before?.patient_picp ?? null, after:pair?.after?.patient_picp ?? null }
  })
  const steps = [...(c.report?.rollout ?? [])].sort((a,b) => a.horizon-b.horizon)
  const intervals = (key: keyof Coverage) => steps.map(r => {
    const pair = r.intervals?.[level]
    return { x:r.horizon, target:level/100, before:pair?.before?.[key] ?? null, after:pair?.after?.[key] ?? null }
  })
  return <section className="ev-sheet">
    <div className="ev-head">
      <div><small>TSD · MWM　 /　研究评估</small><h2>多步预测与区间校准</h2></div>
      <div><small>总体均方误差降幅</small><strong>{percent(gain(model?.overall))}</strong></div>
      <div><small>患者级覆盖率{level != null && " · 目标 " + level + "%"}</small><strong>{percent(overall?.after?.patient_picp)}</strong></div>
      <button disabled={b.busy || c.busy} onClick={() => { void b.refresh(); void c.refresh() }}>刷新报告</button>
    </div>
    <div className="ev-tools"><h3>独立基准测试</h3>{b.picker}
      {model && <select aria-label="对比基线的模型" value={active[0]} onChange={e => choose(e.target.value)}>
        {choices.map(([id],i) => <option key={id} value={id}>{lines[i+1].name}</option>)}</select>}
      {model && <Legend items={lines}/>}</div>
    {!model ? <p>{b.status} · B-04</p> : <div className="ev-grid">
      <Figure title="A各步预测误差"><Plot rows={rows} series={lines}/></Figure>
      <Figure title="B总体均方误差"><div className="ev-bars">{lines.map((s,i) =>
        <div key={s.key} style={{color:s.color === red ? red : undefined}}>
          <span>{s.name}</span><div><div style={{width:finite(values[i]) ? values[i]/max*100+"%" : 0, background:s.color === red ? red : gray}}/></div>
          <span title={number(values[i])}>{finite(values[i]) ? values[i].toFixed(4) : "—"}</span>
        </div>)}</div></Figure>
      <Figure title="C相对基线的误差降幅"><Plot rows={rows} series={[{key:"gain",name:"误差降幅",color:red}]} unit="gain"/></Figure>
    </div>}
    <div className="ev-tools"><h3>预测区间校准</h3>{c.picker}
      {overall && <><select aria-label="目标覆盖率" value={level} onChange={e => setTarget(Number(e.target.value))}>
        {levels.map(x => <option key={x} value={x}>目标 {x}%</option>)}</select>
        {c.report?.test_patients && <span>{c.report.test_patients} 名测试患者</span>}<Legend items={coverageSeries}/></>}
    </div>
    {!overall ? <p>{c.status} · C-04</p> : <div className="ev-grid">
      <Figure title="D不同目标下的患者级覆盖率"><Plot rows={coverage} series={coverageSeries} levels unit="coverage"/></Figure>
      <Figure title="E各步患者级覆盖率"><Plot rows={intervals("patient_picp")} series={coverageSeries} unit="coverage"/></Figure>
      <Figure title="F平均区间宽度"><Plot rows={intervals("mpiw")} series={coverageSeries.slice(1)}/></Figure>
    </div>}
    <footer>T+n 表示向后推演 n 步。红色标记所选模型或校准后结果。{same && "J 与 U 的点预测误差相同，合并展示。"}两组报告独立选择，仅供研究。</footer>
  </section>
}

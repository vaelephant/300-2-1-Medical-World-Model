import { useState } from "react"
import { useQuery } from "@tanstack/react-query"
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts"

type Row = {model_id:string;model_name:string;[key:string]:string|number|null}
type Feature = {normalized_rmse:number|null;mae:number|null;count:number}
type Bundle = {id:string;summary:{split:string;protocol_id:string;models:Row[];warning:string};features:Record<string,Record<string,Record<string,Feature>>>}
const colors=["#a3a3a3","#525252","#dc2626"]
const fmt=(v:unknown)=>typeof v==="number"&&Number.isFinite(v)?v.toPrecision(5):"—"
const metrics:[string,string,boolean][]=[
 ["Clinical MSE","clinical_mse",false],["Latent MSE","overall_latent_mse",false],
 ["Latent persistence improvement (%)","improvement_pct",true],
 ["Zero-time MSE","zero_time_mse",false],["Consistency · 30d","time_consistency_30d",false],
 ["Consistency · 90d","time_consistency_90d",false],["Consistency · 180d","time_consistency_180d",false],
 ["Evaluation wall time (s)","evaluation_seconds",false],
 ["Prediction windows","prediction_windows",false],["Clinical observations","clinical_observations",false],
 ["Best epoch","best_epoch",false],
]
export default function DX004Benchmark(){
 const [selected,setSelected]=useState("")
 const [model,setModel]=useState("")
 const q=useQuery({queryKey:["dx004"],queryFn:async()=>{
   const r=await fetch("/api/v1/training/runs/benchmark/dx004",{cache:"no-store"})
   if(!r.ok)throw new Error("API "+r.status)
   return (await r.json() as {reports:Bundle[]}).reports
 },refetchInterval:10000})
 const reports=q.data??[]
 const bundle=reports.find(r=>r.id===selected)??reports.find(r=>r.summary.split==="val")??reports[0]
 const rows=bundle?.summary.models??[]
 const active=rows.find(r=>r.model_id===model)??rows[0]
 const features=active?bundle?.features[active.model_id]:undefined
 const keys=Object.keys(features?.["1"]??{})
 const curve=[1,2,3,4,5].map(h=>({h,...Object.fromEntries(rows.map(r=>[r.model_id,r["step_"+h+"_mse"]]))}))
 const temporal=[30,90,180].map(day=>({day,...Object.fromEntries(rows.map(r=>[r.model_id,r["time_consistency_"+day+"d"]]))}))
 return <section className="panel p-4 space-y-4">
  <div className="flex flex-wrap items-center justify-between gap-2"><div><h2 className="text-lg font-semibold">DX-004 · Dynamics comparison</h2><p className="text-xs muted">Frozen observation · Shared evaluation protocol · Research only</p></div><button className="control" onClick={()=>void q.refetch()}>Refresh</button></div>
  {q.isPending&&<p className="text-sm muted">Loading…</p>}
  {q.error&&<p role="alert" className="text-sm text-red-500">{String(q.error)}</p>}
  {!q.isPending&&!q.error&&!bundle&&<div className="rounded-lg border border-dashed p-4 text-sm muted">No completed DX-004 report. Run <code>PYTHONPATH=. python scripts/benchmark_dx004.py</code> from the repository root, then refresh.</div>}
  {bundle&&<>
   <div className="flex flex-wrap items-center gap-3"><select className="control" aria-label="DX-004 report" value={bundle.id} onChange={e=>{setSelected(e.target.value);setModel("")}}>{reports.map(r=><option key={r.id} value={r.id}>{r.id} · {r.summary.split}</option>)}</select><span className="text-xs muted">Protocol verified · {bundle.summary.protocol_id.slice(0,12)} · Sample counts verified</span></div>
   <div className="grid gap-3 sm:grid-cols-3">{rows.map((r,i)=><div key={r.model_id} className="rounded-lg border border-border p-4"><div className="text-xs muted">{r.model_id}</div><div className="font-medium" style={{color:colors[i]}}>{r.model_name}</div><div className="text-2xl tabular-nums mt-2">{fmt(r.clinical_mse)}</div><div className="text-xs muted">Clinical MSE · standardized</div></div>)}</div>
   <div className="overflow-x-auto"><table className="w-full text-xs text-left"><thead><tr><th className="p-2">Metric</th>{rows.map(r=><th key={r.model_id} className="p-2">{r.model_name}</th>)}</tr></thead><tbody>{metrics.map(([label,key,higher],index)=>{const values=rows.map(r=>r[key]).filter((v):v is number=>typeof v==="number"&&Number.isFinite(v));const best=higher?Math.max(...values):Math.min(...values);return <tr key={key} className="border-t border-border"><td className="p-2">{label}</td>{rows.map(r=><td key={r.model_id} className={"p-2 tabular-nums "+(index<8&&r[key]===best?"font-semibold text-red-600":"")}>{fmt(r[key])}</td>)}</tr>})}</tbody></table></div>
   <div><h3 className="font-semibold">Multi-step latent MSE</h3><ResponsiveContainer width="100%" height={260}><LineChart data={curve}><CartesianGrid vertical={false}/><XAxis dataKey="h" tickFormatter={v=>"T+"+v}/><YAxis/><Tooltip/><Legend/>{rows.map((r,i)=><Line key={r.model_id} dataKey={r.model_id} name={r.model_name} stroke={colors[i]} strokeWidth={2}/>)}</LineChart></ResponsiveContainer></div>
   <div><h3 className="font-semibold">Time consistency</h3><p className="text-xs muted">Fixed action, direct versus three substeps. Not a measure of clinical accuracy.</p><ResponsiveContainer width="100%" height={240}><LineChart data={temporal}><CartesianGrid vertical={false}/><XAxis dataKey="day" unit="d"/><YAxis/><Tooltip/><Legend/>{rows.map((r,i)=><Line key={r.model_id} dataKey={r.model_id} name={r.model_name} stroke={colors[i]} strokeWidth={2}/>)}</LineChart></ResponsiveContainer></div>
   <div className="space-y-2 overflow-x-auto"><h3 className="font-semibold">Clinical NRMSE · feature × horizon</h3><select className="control" aria-label="Heatmap model" value={active?.model_id??""} onChange={e=>setModel(e.target.value)}>{rows.map(r=><option key={r.model_id} value={r.model_id}>{r.model_name}</option>)}</select><table className="w-full text-xs border-separate border-spacing-1"><thead><tr><th className="text-left">Feature</th>{[1,2,3,4,5].map(h=><th key={h}>T+{h}</th>)}</tr></thead><tbody>{keys.map(k=><tr key={k}><th className="text-left p-2">{k}</th>{[1,2,3,4,5].map(h=>{const cell=features?.[String(h)]?.[k];const v=cell?.normalized_rmse;return <td key={h} className="p-2 rounded text-center tabular-nums bg-muted" style={typeof v==="number"?{backgroundColor:"rgba(220,38,38,"+Math.min(.35,Math.max(0,v)*.15)+")"}:undefined} title={"n="+(cell?.count??"—")+" · raw MAE "+fmt(cell?.mae)}>{fmt(v)}</td>})}</tr>)}</tbody></table></div>
   <p className="text-xs muted">{bundle.summary.warning} Wall time includes loading. Improvement is relative to latent persistence, not clinical persistence. Red table values indicate per-metric best, not an overall winner.</p>
  </>}
 </section>
}

import { useState } from "react"
import { useQuery } from "@tanstack/react-query"

const stages = ["observation","dynamics","joint","uncertainty","cohorts","calibration","evaluation"] as const
type Stage = {status:string; started_at?:string; finished_at?:string}
type Entry = {id:string; status:{status:string; current_stage?:string; error?:string; started_at?:string; finished_at?:string; stages:Record<string,Stage>}; log:string}

export default function PipelineMonitor(){
  const [selected,setSelected]=useState("")
  const query=useQuery({queryKey:["pipeline-status"],queryFn:async()=>{
    const response=await fetch("/api/v1/training/runs/pipeline/status",{cache:"no-store"})
    if(!response.ok) throw new Error("Pipeline API: "+response.status)
    return (await response.json() as {pipelines:Entry[]}).pipelines
  },refetchInterval:3000})
  const entries=query.data??[]
  const entry=entries.find(e=>e.id===selected)??entries[0]
  if(query.error) return <div className="panel p-4 text-red-500">{String(query.error)}</div>
  if(!entry) return <div className="panel p-8 text-sm muted">{query.isPending?"Loading pipeline...":"暂无流水线运行记录。请通过终端启动训练；Dry Run 不生成运行记录。"}</div>
  const state=entry.status
  const completed=stages.filter(k=>state.stages[k]?.status==="completed").length
  return <div className="space-y-4">
    <div className="panel p-4 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3"><h2 className="font-medium">Training Pipeline</h2><select className="control" value={entry.id} onChange={e=>setSelected(e.target.value)}>{entries.map(e=><option key={e.id}>{e.id}</option>)}</select></div>
      <div className="grid grid-cols-3 gap-3"><div><div className="muted text-xs">Progress</div><div className="text-2xl tabular-nums">{completed} / 7</div></div><div><div className="muted text-xs">Recorded status</div><div className="text-lg">{state.status}</div></div><div><div className="muted text-xs">Current stage</div><div className="text-lg">{state.current_stage??"—"}</div></div></div>
      <div className="h-1.5 rounded bg-zinc-500/20"><div className="h-full rounded bg-red-600" style={{width:completed/7*100+"%"}}/></div>
      {stages.map((key,i)=>{const s=state.stages[key];return <div key={key} className="flex items-center gap-4 border-b py-3" style={{borderColor:"var(--border)"}}><span className="muted text-xs">0{i+1}</span><span className="flex-1 capitalize text-sm">{key}</span><span className="muted text-xs">{s?.finished_at?new Date(s.finished_at).toLocaleString():""}</span><span className={s?.status==="completed"?"text-green-600 text-xs":"text-xs muted"}>{s?.status??"pending"}</span></div>})}
      {state.error&&<div className="text-red-500 text-xs whitespace-pre-wrap">{state.error}</div>}
      <p className="muted text-xs">Research only · Auto refresh 3s · 状态来自磁盘记录，不代表进程存活检测。</p>
    </div>
    <div className="panel p-4"><h3 className="text-sm font-medium mb-3">Current stage log</h3><pre className="text-xs whitespace-pre-wrap break-all max-h-96 overflow-auto">{entry.log||"暂无当前阶段日志"}</pre></div>
  </div>
}

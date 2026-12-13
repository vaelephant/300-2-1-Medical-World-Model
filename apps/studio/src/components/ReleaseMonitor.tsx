import { useQuery } from "@tanstack/react-query"
type Release = {id:string; integrity_verified:boolean; manifest:{release:string;parameters:number;source_epoch:number;files:Record<string,string>};schema?:{max_horizon:number;latent_dim:number;feature_keys:string[];coverage_levels:number[]}}
export default function ReleaseMonitor(){
 const q=useQuery({queryKey:["model-releases"],queryFn:async()=>{
  const r=await fetch("/api/v1/training/runs/releases/list",{cache:"no-store"})
  if(!r.ok) throw new Error("Release API: "+r.status)
  return (await r.json() as {releases:Release[]}).releases
 }})
 if(q.error)return <div className="panel p-4 text-red-500">{String(q.error)}</div>
 return <div className="space-y-4"><div className="flex justify-between items-center"><h2 className="font-medium">Model Releases</h2><button className="control" onClick={()=>void q.refetch()}>Refresh</button></div>
 {q.isPending?<p className="muted">Loading...</p>:!q.data?.length?<div className="panel p-6 muted">暂无模型包，请使用 package_model.py 导出。</div>:q.data.map(r=><div key={r.id} className="panel p-5 space-y-4">
 <div className="flex justify-between"><div><h3 className="text-xl font-semibold">{r.id}</h3><p className="muted text-xs">{r.manifest.release} · Research only</p></div><span className={r.integrity_verified?"text-green-600 text-xs":"text-red-500 text-xs"}>{r.integrity_verified?"SHA256 verified":"Integrity failed"}</span></div>
 <div className="grid grid-cols-2 md:grid-cols-4 gap-4">{[["Parameters",r.manifest.parameters],["Source epoch",r.manifest.source_epoch],["Latent dimension",r.schema?.latent_dim],["Max horizon",r.schema?.max_horizon]].map(([k,v])=><div key={k}><p className="muted text-xs">{k}</p><p className="text-xl tabular-nums">{v??"—"}</p></div>)}</div>
 {Object.entries(r.manifest.files).map(([name,hash])=><div key={name} className="flex flex-wrap gap-2 justify-between border-t pt-2 text-xs" style={{borderColor:"var(--border)"}}><span>{name}</span><code className="muted break-all">{hash}</code></div>)}
 <p className="muted text-xs">文件指纹校验不等于临床验证或预测一致性测试。</p></div>)}</div>
}

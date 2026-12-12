import { CartesianGrid, Line, LineChart, XAxis, YAxis, Tooltip, Legend, ReferenceLine, ResponsiveContainer } from "recharts"
import type { Evaluation, HistoryPoint } from "../types/trading"

const fmt = (v: unknown) => typeof v === "number" && Number.isFinite(v) ? v.toFixed(6) : "—"
type Series = { key: keyof HistoryPoint; label: string; color: string; scale?: number }

function Trend({title, history, series, target}: {title:string;history:HistoryPoint[];series:Series[];target?:number}) {
  const available = series.filter(s => history.some(p => typeof p[s.key] === "number"))
  const data = history.map(p => ({...p, ...Object.fromEntries(available.map(s => [s.key, typeof p[s.key] === "number" ? Number(p[s.key]) * (s.scale ?? 1) : null]))}))
  return <section className="panel p-4 space-y-3">
    <h3 className="text-sm font-semibold">{title}</h3>
    {!available.length ? <div className="h-48 flex items-center justify-center muted text-xs">等待训练记录</div> :
    <ResponsiveContainer width="100%" height={240}><LineChart data={data}>
      <CartesianGrid stroke="var(--border)" vertical={false}/>
      <XAxis dataKey="epoch" tick={{fontSize:11}}/>
      <YAxis tick={{fontSize:11}} domain={target === undefined ? ["auto","auto"] : [0,100]}/>
      <Tooltip contentStyle={{background:"var(--surface)",border:"1px solid var(--border)",fontSize:12}}/>
      <Legend wrapperStyle={{fontSize:11}}/>
      {target !== undefined && <ReferenceLine y={target} stroke="#a1a1aa" strokeDasharray="4 4"/>}
      {available.map(s=><Line key={s.key} dataKey={s.key} name={s.label} stroke={s.color} strokeWidth={1.7} dot={history.length===1} isAnimationActive={false}/>)}
    </LineChart></ResponsiveContainer>}
  </section>
}

export default function UncertaintyTrainingMonitor({history,config,evaluation}:{history:HistoryPoint[];config:Record<string,unknown>;evaluation:Evaluation|null}) {
  const last=history[history.length-1]
  const best=history.filter(p=>typeof p.val_nll==="number" && Number.isFinite(p.val_nll)).reduce<HistoryPoint|undefined>((a,p)=>!a || p.val_nll! < a.val_nll! ? p:a,undefined)
  const checks = [["Frozen core weights",evaluation?.world_model_frozen],["Point prediction preserved",evaluation?.point_prediction_preserved],["Dataset integrity",evaluation?.dataset_integrity_verified],["Full checkpoint reload",evaluation?.full_checkpoint_reload_verified]] as const
  return <div className="space-y-4">
    <section className="panel p-5 space-y-4">
      <div className="flex justify-between flex-wrap gap-2"><div><h2 className="text-sm font-semibold">Uncertainty Training · {config.world_model_type==="mwm_v1"?"MWM V1":"MWM-U"}</h2><p className="text-xs muted mt-1">Conditional Gaussian · Research only · Uncalibrated</p></div><span className="text-xs muted">{evaluation?"Evaluation complete":"Awaiting final evaluation"}</span></div>
      <div className="grid grid-cols-4 gap-2">{["O · Encoder","D · Dynamics","P · Decoder","U · Variance"].map((name,i)=><div key={name} className="rounded border border-border p-3"><div className="text-xs font-medium">{name}</div><div className={i===3?"text-xs text-red-600 mt-2":"text-xs muted mt-2"}>{i===3?"Trainable":config.world_model_frozen===true?"Frozen":"—"}</div></div>)}</div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">{[["Trainable parameters",config.parameters],["Frozen parameters",config.frozen_parameters],["Learning rate",config.lr],["Horizon",config.max_horizon],["Initial NLL",fmt(evaluation?.initial_val_nll)],["Best NLL",fmt(evaluation?.best_val_loss ?? best?.val_nll)],["Best epoch",evaluation?.best_epoch ?? best?.epoch],["Point MSE (validation)",fmt(last?.val_mse)]].map(([k,v])=><div key={String(k)} className="border border-border rounded p-3"><div className="text-xs muted">{String(k)}</div><div className="font-mono text-sm mt-1">{v==null?"—":String(v)}</div></div>)}</div>
      <p className="text-xs muted break-all">Source: {String(config.source_checkpoint??"—")}</p>
      <p className="text-xs muted">训练期间 Best NLL 仅统计已记录轮次；最终报告包含 Epoch 0。</p>
    </section>
    <Trend title="Gaussian NLL · Training / Validation" history={history} series={[{key:"train_nll",label:"Train NLL",color:"#71717a"},{key:"val_nll",label:"Validation NLL",color:"#dc2626"}]}/>
    <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
      <Trend title="Validation CRPS" history={history} series={[{key:"val_crps",label:"CRPS",color:"#dc2626"}]}/>
      <Trend title="Validation coverage (%)" history={history} target={90} series={[{key:"val_picp80",label:"80% PI",color:"#a1a1aa",scale:100},{key:"val_picp90",label:"90% PI",color:"#dc2626",scale:100},{key:"val_picp95",label:"95% PI",color:"#52525b",scale:100}]}/>
      <Trend title="90% prediction interval width" history={history} series={[{key:"val_mpiw90",label:"MPIW90",color:"#dc2626"}]}/>
      <Trend title="Mean predictive standard deviation" history={history} series={[{key:"val_mean_std",label:"Mean std",color:"#71717a"}]}/>
      <Trend title="Frozen point prediction MSE" history={history} series={[{key:"val_mse",label:"Validation MSE",color:"#71717a"}]}/>
      <Trend title="Uncertainty gradient norm" history={history} series={[{key:"grad_uncertainty",label:"Gradient norm",color:"#dc2626"}]}/>
    </div>
    <section className="panel p-4 space-y-3"><h3 className="text-sm font-semibold">Model integrity</h3>{checks.map(([name,value])=><div key={name} className="flex justify-between text-xs border-b border-border py-2"><span>{name}</span><span className={value===true?"text-green-600":"muted"}>{value===true?"PASSED":value===false?"Not verified":"Awaiting report"}</span></div>)}</section>
  </div>
}

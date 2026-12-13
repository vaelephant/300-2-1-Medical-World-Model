import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import evaluation from "../data/evaluation.json";
import { SlideChrome } from "../components/SlideChrome";
import { SlideHeader } from "../components/SlideHeader";

export function Slide12MultiHorizon() {
  const data = evaluation.multi_horizon.map((r) => ({
    step: `Step ${r.step}`,
    mse: r.mse,
    crps: r.crps,
  }));

  return (
    <section className="slide">
      <SlideHeader
        chapter="Validation"
        page="P12"
        title="Multi-Horizon Prediction"
        subtitle="多步预测能力 · 合成测试集"
      />

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24, height: "calc(100% - 200px)", marginTop: 24 }}>
        <div className="panel">
          <h3>Multi-step MSE</h3>
          <div style={{ width: "100%", height: 420 }}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data}>
                <CartesianGrid stroke="#E5E5E5" vertical={false} />
                <XAxis dataKey="step" tick={{ fill: "#737373" }} axisLine={{ stroke: "#E5E5E5" }} tickLine={false} />
                <YAxis tick={{ fill: "#737373" }} axisLine={false} tickLine={false} domain={[0.03, 0.07]} />
                <Tooltip contentStyle={{ borderRadius: 12, borderColor: "#E5E5E5" }} />
                <Line type="monotone" dataKey="mse" stroke="#D92D35" strokeWidth={3} dot={{ r: 5 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="panel">
          <h3>Multi-step CRPS</h3>
          <div style={{ width: "100%", height: 420 }}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data}>
                <CartesianGrid stroke="#E5E5E5" vertical={false} />
                <XAxis dataKey="step" tick={{ fill: "#737373" }} axisLine={{ stroke: "#E5E5E5" }} tickLine={false} />
                <YAxis tick={{ fill: "#737373" }} axisLine={false} tickLine={false} domain={[0.08, 0.14]} />
                <Tooltip contentStyle={{ borderRadius: 12, borderColor: "#E5E5E5" }} />
                <Line type="monotone" dataKey="crps" stroke="#527D83" strokeWidth={3} dot={{ r: 5 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <p className="note" style={{ marginTop: 12 }}>
        MSE 为归一化临床指标均方误差，不是误差百分比，也不是临床诊断准确率。来源：{evaluation.source}
      </p>
      <SlideChrome chapter="VALIDATION" index={12} total={20} />
    </section>
  );
}

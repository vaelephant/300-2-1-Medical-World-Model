import {
  Bar,
  BarChart,
  CartesianGrid,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import evaluation from "../data/evaluation.json";
import { SlideChrome } from "../components/SlideChrome";

const chartData = evaluation.patient_coverage.map((row) => ({
  name: `${row.level}%`,
  target: row.level,
  before: row.before,
  after: row.after,
}));

export function Slide13Calibration() {
  const highlight = evaluation.patient_coverage.find((r) => r.level === 90)!;

  return (
    <section className="slide">
      <p className="eyebrow">Validation · P13</p>
      <h2 className="slide-title">Calibrated Predictive Uncertainty</h2>
      <p className="slide-title-zh">经过校准的预测不确定性 · 患者级覆盖率</p>

      <div style={{ display: "grid", gridTemplateColumns: "1.25fr 0.75fr", gap: 28, height: "calc(100% - 168px)", marginTop: 28 }}>
        <div className="panel" style={{ padding: 24 }}>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
            <h3 style={{ margin: 0 }}>患者级预测区间覆盖率</h3>
            <span className="note">合成校准队列 {evaluation.calibration_patients} · 测试队列 {evaluation.test_patients}</span>
          </div>
          <div style={{ width: "100%", height: 520 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} barGap={8} barCategoryGap="28%">
                <CartesianGrid stroke="#E5E5E5" vertical={false} />
                <XAxis dataKey="name" tick={{ fill: "#737373", fontSize: 14 }} axisLine={{ stroke: "#E5E5E5" }} tickLine={false} />
                <YAxis domain={[0, 100]} tick={{ fill: "#737373", fontSize: 14 }} axisLine={false} tickLine={false} unit="%" />
                <Tooltip
                  formatter={(value, key) => [
                    `${Number(value ?? 0).toFixed(2)}%`,
                    key === "before" ? "校准前" : "校准后",
                  ]}
                  contentStyle={{ borderRadius: 12, borderColor: "#E5E5E5" }}
                />
                <ReferenceLine y={80} stroke="#C4C4C4" strokeDasharray="4 4" />
                <ReferenceLine y={90} stroke="#C4C4C4" strokeDasharray="4 4" />
                <ReferenceLine y={95} stroke="#C4C4C4" strokeDasharray="4 4" />
                <Bar dataKey="before" name="校准前" fill="#94A3B8" radius={[6, 6, 0, 0]} />
                <Bar dataKey="after" name="校准后" fill="#D92D35" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div style={{ display: "flex", gap: 18, marginTop: 8 }}>
            <span className="pill">灰 · 校准前</span>
            <span className="pill">
              <em>红</em> · 校准后
            </span>
            <span className="pill">虚线 · 目标覆盖率</span>
          </div>
        </div>

        <aside style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div className="panel" style={{ textAlign: "left" }}>
            <div style={{ fontSize: 14, color: "var(--muted)", letterSpacing: "0.08em" }}>90% 目标 · 患者级覆盖率</div>
            <div className="stat-xl" style={{ marginTop: 8 }}>
              {highlight.after.toFixed(2)}%
            </div>
            <p className="note" style={{ marginTop: 12 }}>
              校准前 {highlight.before}% → 校准后 {highlight.after}%
            </p>
          </div>
          <div className="panel" style={{ flex: 1 }}>
            <h3>校准细节</h3>
            <ul style={{ margin: 0, paddingLeft: 18 }}>
              <li>{evaluation.coefficient_count} 个校准系数 = 10 特征 × 5 步长 × 3 覆盖水平</li>
              <li>90% 区间平均宽度增加约 {highlight.mpiw_relative_change}%</li>
              <li>覆盖率提升伴随区间变宽</li>
            </ul>
            <p className="note" style={{ marginTop: 16 }}>
              患者级覆盖率不等于临床诊断准确率；结果来自合成数据评估队列，不代表真实患者有效性。
            </p>
          </div>
        </aside>
      </div>
      <SlideChrome chapter="VALIDATION" index={13} />
    </section>
  );
}

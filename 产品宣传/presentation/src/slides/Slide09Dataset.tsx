import { SlideChrome } from "../components/SlideChrome";
import { SlideHeader } from "../components/SlideHeader";

const flow = ["原始医疗数据", "字段本体", "标准化", "时间语义", "患者事件序列", "时序训练集"];
const features = [
  "AFP",
  "ALT",
  "AST",
  "TBIL",
  "Albumin",
  "INR",
  "Platelet",
  "Creatinine",
  "Tumor Size",
  "Tumor Number",
];
const times = ["t1", "t2", "t3", "t4", "t5"];

export function Slide09Dataset() {
  return (
    <section className="slide">
      <SlideHeader
        chapter="Technology"
        page="P09"
        title="Temporal Clinical Dataset"
        subtitle="全病程时序训练数据集"
      />

      <p className="kicker" style={{ marginTop: 20 }}>
        需要的不是医学问答数据，而是以患者为单位、按时间组织的纵向临床观测数据。
      </p>

      <div style={{ marginTop: 28, display: "flex", alignItems: "center", gap: 8 }}>
        {flow.map((s, i) => (
          <div key={s} style={{ display: "flex", alignItems: "center", gap: 8, flex: 1 }}>
            <div className="panel" style={{ flex: 1, textAlign: "center", padding: "16px 8px", fontSize: 16 }}>
              {s}
            </div>
            {i < flow.length - 1 && <span style={{ color: "var(--brand)" }}>→</span>}
          </div>
        ))}
      </div>

      <div className="panel" style={{ marginTop: 28 }}>
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 14 }}>
          <h3 style={{ margin: 0 }}>合成患者训练样本矩阵（示意）</h3>
          <span className="note">含：患者 ID · 观测时间 · 指标 · 治疗 · Δt · 缺失掩码</span>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "120px repeat(10, 1fr)", gap: 6, fontSize: 13 }}>
          <div style={{ color: "var(--muted)" }}>Time \\ Feat</div>
          {features.map((f) => (
            <div key={f} style={{ textAlign: "center", color: "var(--muted)", fontWeight: 600 }}>
              {f}
            </div>
          ))}
          {times.map((t, ri) => [
            <div key={`${t}-label`} style={{ fontWeight: 600 }}>
              {t}
            </div>,
            ...features.map((f, ci) => {
              const missing = (ri + ci) % 7 === 0;
              return (
                <div
                  key={`${t}-${f}`}
                  style={{
                    textAlign: "center",
                    padding: "8px 0",
                    borderRadius: 6,
                    background: missing ? "#FEE2E2" : "#F1F5F9",
                    color: missing ? "#D92D35" : "#171717",
                  }}
                >
                  {missing ? "—" : ((ri * 1.7 + ci * 0.8) % 9).toFixed(1)}
                </div>
              );
            }),
          ])}
        </div>
      </div>

      <p className="note" style={{ marginTop: 18 }}>
        当前研究版采用合成时序数据完成训练与验证。真实医院数据生产及验证是下一阶段工作。
      </p>
      <SlideChrome chapter="TECHNOLOGY" index={9} total={20} />
    </section>
  );
}

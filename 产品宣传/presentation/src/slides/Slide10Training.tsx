import { SlideChrome } from "../components/SlideChrome";
import { SlideHeader } from "../components/SlideHeader";

const stages = [
  { id: "01", title: "Observation", desc: "状态编码器与观测重建" },
  { id: "02", title: "Dynamics", desc: "隐状态演化与多步预测" },
  { id: "03", title: "Joint", desc: "联合优化 O、D、P" },
  { id: "04", title: "Uncertainty", desc: "冻结点预测，学习方差" },
  { id: "05", title: "Calibration", desc: "独立校准队列区间校准" },
  { id: "06", title: "Eval & Pack", desc: "评估、封装与推理验收" },
];

export function Slide10Training() {
  return (
    <section className="slide">
      <SlideHeader
        chapter="Validation"
        page="P10"
        title="Model Training Pipeline"
        subtitle="模型训练体系"
      />

      <div style={{ display: "grid", gridTemplateColumns: "repeat(6, 1fr)", gap: 14, marginTop: 40 }}>
        {stages.map((s, i) => (
          <div key={s.id} style={{ position: "relative" }}>
            <div className="panel" style={{ minHeight: 260, padding: "22px 18px" }}>
              <div style={{ fontSize: 13, color: "var(--brand)", letterSpacing: "0.12em", fontWeight: 650 }}>
                STAGE {s.id}
              </div>
              <div style={{ marginTop: 14, fontSize: 24, fontWeight: 650 }}>{s.title}</div>
              <p style={{ marginTop: 14, color: "var(--muted)", fontSize: 16, lineHeight: 1.5 }}>{s.desc}</p>
            </div>
            {i < stages.length - 1 && (
              <div
                style={{
                  position: "absolute",
                  right: -12,
                  top: "50%",
                  transform: "translateY(-50%)",
                  color: "var(--brand)",
                  fontSize: 22,
                  zIndex: 2,
                }}
              >
                →
              </div>
            )}
          </div>
        ))}
      </div>

      <div style={{ marginTop: 36, display: "flex", gap: 18, alignItems: "stretch" }}>
        <div className="panel" style={{ flex: 1 }}>
          <div style={{ fontSize: 14, color: "var(--muted)" }}>合成患者训练规模</div>
          <div className="stat-xl" style={{ fontSize: 72, marginTop: 4 }}>
            10,000
          </div>
        </div>
        <div className="panel" style={{ flex: 2, display: "flex", alignItems: "center" }}>
          <p className="note" style={{ margin: 0, fontSize: 16 }}>
            所有数据规模及阶段信息发布前需与正式模型报告核对。当前为研究版合成数据训练流水线。
          </p>
        </div>
      </div>
      <SlideChrome chapter="VALIDATION" index={10} total={20} />
    </section>
  );
}

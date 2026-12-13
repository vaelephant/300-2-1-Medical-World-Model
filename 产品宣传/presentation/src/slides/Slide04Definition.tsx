import { SlideChrome } from "../components/SlideChrome";
import { SlideHeader } from "../components/SlideHeader";

const pipeline = [
  { en: "Patient History", zh: "患者历史" },
  { en: "Latent State zₜ", zh: "当前隐状态" },
  { en: "Disease Dynamics", zh: "疾病动力学" },
  { en: "Future State", zh: "未来隐状态" },
  { en: "Clinical Pred.", zh: "指标预测" },
];

const pillars = [
  { en: "State", zh: "状态" },
  { en: "Time", zh: "时间" },
  { en: "Treatment", zh: "治疗条件" },
  { en: "Uncertainty", zh: "不确定性" },
];

export function Slide04Definition() {
  return (
    <section className="slide">
      <SlideHeader
        chapter="Why"
        page="P04"
        title="What Is a Medical World Model?"
        subtitle="什么是医疗世界模型？"
      />

      <p className="kicker" style={{ marginTop: 28, maxWidth: 1500, fontSize: 22 }}>
        医疗世界模型是一种面向患者全病程的时序状态动力学模型：学习临床观测、时间变化与治疗条件之间的关系，
        构建患者隐状态空间，并对未来疾病状态进行预测和情景推演。
      </p>

      <div style={{ marginTop: 40, display: "flex", alignItems: "center", gap: 12 }}>
        {pipeline.map((n, i) => (
          <div key={n.en} style={{ display: "flex", alignItems: "center", gap: 12, flex: 1 }}>
            <div
              className="panel"
              style={{
                flex: 1,
                textAlign: "center",
                padding: "28px 12px",
                borderColor: i === 1 || i === 2 ? "rgba(217,45,53,0.35)" : "var(--line)",
              }}
            >
              <div style={{ fontSize: 20, fontWeight: 650 }}>{n.en}</div>
              <div style={{ marginTop: 8, color: "var(--muted)", fontSize: 16 }}>{n.zh}</div>
            </div>
            {i < pipeline.length - 1 && <div style={{ color: "var(--brand)", fontSize: 28 }}>→</div>}
          </div>
        ))}
      </div>

      <div className="panel" style={{ marginTop: 28, padding: "22px 28px" }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 18, fontSize: 22 }}>
          <div>
            z<sub>t</sub> = Encoder(History)
          </div>
          <div>
            z<sub>t+1</sub> = Dynamics(z<sub>t</sub>, a<sub>t</sub>, Δt)
          </div>
          <div>
            ŷ<sub>t+1</sub> = Decoder(z<sub>t+1</sub>)
          </div>
        </div>
      </div>

      <div style={{ marginTop: 28, display: "flex", gap: 12 }}>
        {pillars.map((p) => (
          <div key={p.en} className="pill" style={{ flex: 1, justifyContent: "center", padding: "14px 18px" }}>
            <em>{p.en}</em> · {p.zh}
          </div>
        ))}
      </div>

      <SlideChrome chapter="WHY" index={4} total={20} />
    </section>
  );
}

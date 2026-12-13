import { SlideChrome } from "../components/SlideChrome";
import { SlideHeader } from "../components/SlideHeader";

const loop = ["Clinical Observation", "State Reconstruction", "Future Simulation", "New Observation"];

export function Slide14DigitalTwin() {
  return (
    <section className="slide">
      <SlideHeader
        chapter="Application"
        page="P14"
        title="From World Model to Digital Twin."
        subtitle="从世界模型到患者数字孪生"
      />

      <div style={{ display: "grid", gridTemplateColumns: "0.9fr 1.2fr 0.9fr", gap: 20, height: "calc(100% - 220px)", marginTop: 24 }}>
        <div className="panel">
          <h3>患者历史</h3>
          <ul style={{ paddingLeft: 18, margin: "12px 0 0" }}>
            <li>临床观测</li>
            <li>治疗记录</li>
            <li>时间轴事件</li>
          </ul>
          <img
            src="/screenshots/01-patient-journey.png"
            alt="Patient history"
            style={{ width: "100%", marginTop: 16, borderRadius: 10, border: "1px solid var(--line)" }}
          />
        </div>

        <div className="panel" style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
          <div
            style={{
              width: 220,
              height: 220,
              borderRadius: "50%",
              border: "2px solid rgba(217,45,53,0.35)",
              background: "radial-gradient(circle at 40% 35%, #fff 0%, #F5F5F7 70%)",
              display: "grid",
              placeItems: "center",
              textAlign: "center",
              padding: 24,
            }}
          >
            <div>
              <div style={{ fontSize: 14, color: "var(--brand)", letterSpacing: "0.12em" }}>ENGINE</div>
              <div style={{ marginTop: 8, fontSize: 28, fontWeight: 650 }}>MWM</div>
              <div style={{ marginTop: 6, color: "var(--muted)", fontSize: 16 }}>状态计算引擎</div>
            </div>
          </div>
          <p className="note" style={{ marginTop: 18, textAlign: "center" }}>
            以医疗世界模型驱动患者数字孪生的状态重建与未来推演。
          </p>
        </div>

        <div className="panel">
          <h3>当前与未来</h3>
          <ul style={{ paddingLeft: 18, margin: "12px 0 0" }}>
            <li>当前隐状态</li>
            <li>未来临床指标</li>
            <li>概率预测区间</li>
          </ul>
          <img
            src="/screenshots/03-future-prediction.png"
            alt="Future prediction"
            style={{ width: "100%", marginTop: 16, borderRadius: 10, border: "1px solid var(--line)" }}
          />
        </div>
      </div>

      <div style={{ marginTop: 18, display: "flex", gap: 10, alignItems: "center" }}>
        {loop.map((s, i) => (
          <div key={s} style={{ display: "flex", alignItems: "center", gap: 10, flex: 1 }}>
            <div className="pill" style={{ flex: 1, justifyContent: "center" }}>
              {s}
            </div>
            {i < loop.length - 1 && <span style={{ color: "var(--brand)" }}>→</span>}
          </div>
        ))}
      </div>
      <SlideChrome chapter="APPLICATION" index={14} total={20} />
    </section>
  );
}

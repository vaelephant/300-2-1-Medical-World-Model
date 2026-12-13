import { SlideChrome } from "../components/SlideChrome";
import { SlideHeader } from "../components/SlideHeader";

const loop = ["Observe", "Encode", "Predict", "Observe Again"];

export function Slide18TwinUpdate() {
  return (
    <section className="slide">
      <SlideHeader
        chapter="Application"
        page="P18"
        title="Continuous Digital Twin Update"
        subtitle="持续更新的患者数字孪生"
      />

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 18, height: "calc(100% - 230px)", marginTop: 24 }}>
        <div className="panel">
          <h3>原有预测</h3>
          <p className="note">灰色虚线 · 更新前轨迹</p>
          <svg viewBox="0 0 320 220" width="100%" height="180" aria-hidden>
            <path d="M20 160 C 80 140, 120 100, 160 110 S 240 150, 300 130" fill="none" stroke="#94A3B8" strokeWidth="2.5" strokeDasharray="6 5" />
          </svg>
        </div>
        <div className="panel">
          <h3>新增观测</h3>
          <p className="note">新临床事件到达</p>
          <div style={{ marginTop: 28, textAlign: "center" }}>
            <div
              style={{
                display: "inline-block",
                border: "2px solid var(--brand)",
                borderRadius: 999,
                padding: "14px 22px",
                fontWeight: 650,
              }}
            >
              New Observation
            </div>
            <p style={{ marginTop: 18, color: "var(--muted)" }}>重编码历史 → 更新隐状态</p>
          </div>
        </div>
        <div className="panel" style={{ padding: 0, overflow: "hidden" }}>
          <div style={{ padding: "14px 16px" }}>
            <h3 style={{ margin: 0 }}>更新后预测</h3>
            <p className="note">红色实线 · 刷新后轨迹</p>
          </div>
          <img
            src="/screenshots/05-digital-twin-update.png"
            alt="Digital twin update"
            style={{ width: "100%", height: "72%", objectFit: "cover", objectPosition: "top" }}
          />
        </div>
      </div>

      <div style={{ marginTop: 18, display: "flex", gap: 10 }}>
        {loop.map((s, i) => (
          <div key={s} style={{ display: "flex", alignItems: "center", gap: 10, flex: 1 }}>
            <div className="pill" style={{ flex: 1, justifyContent: "center" }}>
              <em>{s}</em>
            </div>
            {i < loop.length - 1 && <span style={{ color: "var(--brand)" }}>→</span>}
          </div>
        ))}
      </div>
      <p className="note" style={{ marginTop: 12 }}>
        更新的是患者隐状态与预测结果，不代表实时重新训练模型权重。
      </p>
      <SlideChrome chapter="APPLICATION" index={18} total={20} />
    </section>
  );
}

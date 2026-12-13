import { SlideChrome } from "../components/SlideChrome";
import { TrajectoryArt } from "../components/TrajectoryArt";

export function Slide01Cover() {
  return (
    <section className="slide" style={{ padding: "88px 96px 72px" }}>
      <div style={{ display: "grid", gridTemplateColumns: "1.05fr 0.95fr", height: "100%", gap: 40 }}>
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", maxWidth: 820 }}>
          <div className="brand-bar" style={{ marginBottom: 36 }}>
            <img src="/assets/logo-drseek.png" alt="DR.SeeK" style={{ height: 64, borderRadius: 8 }} />
          </div>
          <p className="eyebrow">Research Release · December 2026</p>
          <h1 style={{ margin: 0, fontSize: 72, lineHeight: 1.05, letterSpacing: "-0.03em", fontWeight: 650 }}>
            TSD · MWM 1.0
          </h1>
          <p style={{ margin: "10px 0 0", fontSize: 36, color: "var(--muted)", fontWeight: 500 }}>
            Medical World Model
          </p>
          <p style={{ margin: "8px 0 0", fontSize: 28, color: "var(--ink)" }}>医疗世界模型</p>

          <div style={{ marginTop: 42, display: "flex", flexWrap: "wrap", gap: 10 }}>
            <span className="pill">
              <em>Temporal Intelligence</em> · 时序智能
            </span>
            <span className="pill">
              <em>Disease Dynamics</em> · 疾病动力学
            </span>
            <span className="pill">
              <em>Digital Twin</em> · 数字孪生
            </span>
          </div>

          <div style={{ marginTop: 48, borderLeft: "3px solid var(--brand)", paddingLeft: 18 }}>
            <p style={{ margin: 0, fontSize: 26, fontWeight: 600 }}>Modeling Disease. Simulating the Future.</p>
            <p style={{ margin: "8px 0 0", fontSize: 20, color: "var(--muted)" }}>从理解疾病，到推演未来。</p>
          </div>
        </div>

        <div style={{ position: "relative", minHeight: 0 }}>
          <TrajectoryArt />
        </div>
      </div>
      <SlideChrome chapter="WHY" index={1} />
    </section>
  );
}

import { SlideChrome } from "../components/SlideChrome";
import { TrajectoryArt } from "../components/TrajectoryArt";

export function Slide20Closing() {
  return (
    <section className="slide" style={{ padding: "88px 96px 72px" }}>
      <div style={{ display: "grid", gridTemplateColumns: "1.1fr 0.9fr", height: "100%", gap: 40 }}>
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "center" }}>
          <p className="eyebrow">TSD · MWM 1.0</p>
          <h1 style={{ margin: 0, fontSize: 64, lineHeight: 1.08, letterSpacing: "-0.03em", fontWeight: 650 }}>
            Modeling Disease.
            <br />
            Simulating the Future.
          </h1>
          <p style={{ margin: "18px 0 0", fontSize: 32, color: "var(--muted)" }}>从理解疾病，到推演未来。</p>

          <div style={{ marginTop: 48, display: "flex", gap: 16, alignItems: "center" }}>
            <img src="/assets/logo-drseek.png" alt="DR.SeeK" style={{ height: 56, borderRadius: 8 }} />
            <div>
              <div style={{ fontSize: 22, fontWeight: 650 }}>Medical World Model</div>
              <div style={{ color: "var(--muted)", marginTop: 4 }}>DR.SeeK · Research Release</div>
            </div>
          </div>

          <div style={{ marginTop: 36, display: "flex", flexWrap: "wrap", gap: 10 }}>
            <span className="pill">
              <em>Temporal Intelligence</em>
            </span>
            <span className="pill">
              <em>Disease Dynamics</em>
            </span>
            <span className="pill">
              <em>Digital Twin</em>
            </span>
          </div>
        </div>
        <div>
          <TrajectoryArt />
        </div>
      </div>
      <SlideChrome chapter="FUTURE" index={20} total={20} />
    </section>
  );
}

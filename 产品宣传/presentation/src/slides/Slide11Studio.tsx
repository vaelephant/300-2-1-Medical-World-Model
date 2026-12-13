import { SlideChrome } from "../components/SlideChrome";
import { SlideHeader } from "../components/SlideHeader";

const nav = [
  "Training Pipeline",
  "Observation Training",
  "Dynamics Training",
  "Joint Training",
  "Uncertainty Training",
  "Calibration",
  "Benchmark Center",
];

export function Slide11Studio() {
  return (
    <section className="slide">
      <SlideHeader
        chapter="Validation"
        page="P11"
        title="Model Training & Experiment Studio"
        subtitle="模型训练与实验平台"
      />

      <div style={{ display: "grid", gridTemplateColumns: "280px 1fr", gap: 20, height: "calc(100% - 168px)", marginTop: 24 }}>
        <aside className="panel" style={{ padding: 16 }}>
          <div style={{ fontSize: 13, color: "var(--muted)", letterSpacing: "0.1em", marginBottom: 12 }}>
            MWM STUDIO
          </div>
          {nav.map((item, i) => (
            <div
              key={item}
              style={{
                padding: "12px 14px",
                borderRadius: 10,
                marginBottom: 6,
                fontSize: 16,
                background: i === 0 ? "var(--brand-soft)" : "transparent",
                color: i === 0 ? "var(--brand)" : "var(--ink)",
                fontWeight: i === 0 ? 650 : 450,
              }}
            >
              {item}
            </div>
          ))}
        </aside>

        <div className="panel" style={{ padding: 0, overflow: "hidden", display: "grid", gridTemplateRows: "auto 1fr" }}>
          <div style={{ padding: "14px 18px", borderBottom: "1px solid var(--line)", display: "flex", justifyContent: "space-between" }}>
            <strong>Training Monitor</strong>
            <span className="note">Loss · Epoch · Val · Checkpoints</span>
          </div>
          <div style={{ background: "#0B1220", position: "relative", minHeight: 0 }}>
            <img
              src="/screenshots/02-disease-evolution.png"
              alt="MWM Studio training monitor"
              style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "top", opacity: 0.95 }}
            />
          </div>
        </div>
      </div>
      <SlideChrome chapter="VALIDATION" index={11} total={20} />
    </section>
  );
}

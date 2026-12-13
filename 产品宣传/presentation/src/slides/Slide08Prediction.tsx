import { SlideChrome } from "../components/SlideChrome";
import { SlideHeader } from "../components/SlideHeader";

export function Slide08Prediction() {
  return (
    <section className="slide">
      <SlideHeader
        chapter="Technology"
        page="P08"
        title="From Latent State to Clinical Prediction."
        subtitle="从隐状态到临床预测"
      />

      <div style={{ display: "grid", gridTemplateColumns: "0.9fr 1.1fr 1.2fr", gap: 20, height: "calc(100% - 168px)", marginTop: 28 }}>
        <div className="panel">
          <h3>未来隐状态</h3>
          <p className="note">128 维矩阵 zₜ₊₁…ₜ₊ₕ</p>
          <div style={{ marginTop: 20, display: "grid", gridTemplateColumns: "repeat(8, 1fr)", gap: 6 }}>
            {Array.from({ length: 64 }).map((_, i) => (
              <div
                key={i}
                style={{
                  height: 18,
                  borderRadius: 3,
                  background: i % 5 === 0 ? "rgba(217,45,53,0.35)" : "#CBD5E1",
                }}
              />
            ))}
          </div>
        </div>

        <div className="panel">
          <h3>解码与不确定性</h3>
          <div style={{ marginTop: 16, display: "flex", flexDirection: "column", gap: 12 }}>
            {[
              "MLP Decoder → μ",
              "Gaussian Variance Head → σ²",
              "Conformal Calibration → PI",
            ].map((s, i) => (
              <div
                key={s}
                style={{
                  border: "1px solid var(--line)",
                  borderRadius: 12,
                  padding: "18px 20px",
                  fontSize: 20,
                  background: i === 2 ? "var(--brand-soft)" : "#fff",
                }}
              >
                {s}
              </div>
            ))}
          </div>
          <div style={{ marginTop: 22, fontSize: 20, lineHeight: 1.7 }}>
            <div>μ = gφ(z)</div>
            <div>σ² = Softplus(hψ(·)) + ε</div>
          </div>
        </div>

        <div className="panel" style={{ position: "relative" }}>
          <h3>概率预测扇形图</h3>
          <svg viewBox="0 0 480 360" width="100%" height="78%" aria-hidden>
            <path d="M40 220 C 120 200, 180 180, 240 170" fill="none" stroke="#64748B" strokeWidth="3" />
            <path d="M240 170 C 300 150, 360 120, 440 90" fill="none" stroke="#D92D35" strokeWidth="2.5" strokeDasharray="6 5" />
            <path d="M240 170 C 310 140, 370 90, 440 40" fill="rgba(217,45,53,0.08)" stroke="none" />
            <path d="M240 170 C 310 190, 370 230, 440 270" fill="rgba(217,45,53,0.08)" stroke="none" />
            <path d="M240 170 C 310 140, 370 90, 440 40" fill="none" stroke="#D92D35" strokeWidth="1.2" opacity="0.45" />
            <path d="M240 170 C 310 190, 370 230, 440 270" fill="none" stroke="#D92D35" strokeWidth="1.2" opacity="0.45" />
            <circle cx="240" cy="170" r="6" fill="#D92D35" />
            <text x="40" y="320" fill="#737373" fontSize="14">
              History
            </text>
            <text x="300" y="320" fill="#D92D35" fontSize="14">
              80 / 90 / 95% PI
            </text>
          </svg>
          <p className="note">不仅输出一个预测值，还表达预测的不确定性。</p>
        </div>
      </div>
      <SlideChrome chapter="TECHNOLOGY" index={8} total={20} />
    </section>
  );
}

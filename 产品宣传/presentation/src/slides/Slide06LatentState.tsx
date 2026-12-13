import { SlideChrome } from "../components/SlideChrome";
import { SlideHeader } from "../components/SlideHeader";

function Matrix({ rows, cols, accent = false }: { rows: number; cols: number; accent?: boolean }) {
  return (
    <svg viewBox={`0 0 ${cols * 18} ${rows * 14}`} width="100%" height="160" aria-hidden>
      {Array.from({ length: rows * cols }).map((_, i) => {
        const c = i % cols;
        const r = Math.floor(i / cols);
        const on = (c + r) % 3 !== 0;
        return (
          <rect
            key={i}
            x={c * 18}
            y={r * 14}
            width="14"
            height="10"
            rx="2"
            fill={accent && on ? "#D92D35" : on ? "#94A3B8" : "#E5E5E5"}
            opacity={accent ? 0.35 + (c / cols) * 0.5 : 0.55}
          />
        );
      })}
    </svg>
  );
}

export function Slide06LatentState() {
  return (
    <section className="slide">
      <SlideHeader
        chapter="Technology"
        page="P06"
        title="Learning the Patient State."
        subtitle="学习患者的疾病状态 · Temporal Transformer Encoder"
      />

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1.2fr 1fr", gap: 20, height: "calc(100% - 200px)", marginTop: 28 }}>
        <div className="panel">
          <h3>输入</h3>
          <ul style={{ margin: "8px 0 16px", paddingLeft: 18 }}>
            <li>Clinical Observation</li>
            <li>Temporal Features</li>
            <li>Treatment History</li>
          </ul>
          <Matrix rows={8} cols={10} />
          <p className="note" style={{ marginTop: 12 }}>
            不规则、存在缺失的时序观测矩阵
          </p>
        </div>

        <div className="panel" style={{ display: "flex", flexDirection: "column" }}>
          <h3>Temporal Transformer</h3>
          <div style={{ marginTop: 18, display: "flex", flexDirection: "column", gap: 12, flex: 1 }}>
            {["Input Projection", "Multi-Head Attention", "Feed-Forward", "Latent State zₜ"].map((s, i) => (
              <div
                key={s}
                style={{
                  border: "1px solid var(--line)",
                  borderRadius: 12,
                  padding: "16px 18px",
                  fontSize: 20,
                  background: i === 3 ? "var(--brand-soft)" : "#fff",
                  borderColor: i === 3 ? "rgba(217,45,53,0.35)" : "var(--line)",
                }}
              >
                {s}
              </div>
            ))}
          </div>
          <p className="formula" style={{ marginTop: 18, fontSize: 20 }}>
            zₜ = Eθ(X≤t, M≤t, Δt≤t, A≤t)
          </p>
        </div>

        <div className="panel">
          <h3>128-d 隐状态</h3>
          <Matrix rows={8} cols={12} accent />
          <div className="panel" style={{ marginTop: 18, padding: 16, background: "#F8FAFC" }}>
            <div style={{ fontSize: 14, color: "var(--muted)" }}>PCA 投影（示意）</div>
            <svg viewBox="0 0 240 120" width="100%" height="110" aria-hidden>
              <circle cx="70" cy="70" r="6" fill="#64748B" opacity="0.5" />
              <circle cx="110" cy="45" r="7" fill="#64748B" opacity="0.55" />
              <circle cx="150" cy="80" r="8" fill="#D92D35" opacity="0.7" />
              <circle cx="180" cy="50" r="5" fill="#527D83" opacity="0.6" />
              <circle cx="95" cy="95" r="4" fill="#94A3B8" />
            </svg>
            <p className="note">PCA 仅为可视化投影，坐标不可直接解释为严重程度或风险。</p>
          </div>
        </div>
      </div>
      <SlideChrome chapter="TECHNOLOGY" index={6} total={20} />
    </section>
  );
}

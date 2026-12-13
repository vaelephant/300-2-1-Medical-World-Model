import { SlideChrome } from "../components/SlideChrome";
import { SlideHeader } from "../components/SlideHeader";

const left = ["医学文本", "语言模型", "知识理解与生成"];
const right = ["患者历史", "状态动力学模型", "未来疾病状态"];

function PathCard({
  title,
  zh,
  steps,
  accent,
}: {
  title: string;
  zh: string;
  steps: string[];
  accent: string;
}) {
  return (
    <div className="panel" style={{ height: "100%", display: "flex", flexDirection: "column" }}>
      <div style={{ fontSize: 14, color: accent, letterSpacing: "0.12em", fontWeight: 650 }}>{title}</div>
      <div style={{ marginTop: 6, fontSize: 28, fontWeight: 650 }}>{zh}</div>
      <div style={{ marginTop: 36, display: "flex", flexDirection: "column", gap: 18, flex: 1, justifyContent: "center" }}>
        {steps.map((s, i) => (
          <div key={s}>
            <div
              style={{
                border: `1px solid ${i === steps.length - 1 ? accent : "var(--line)"}`,
                background: i === steps.length - 1 ? "var(--brand-soft)" : "#fff",
                borderRadius: 14,
                padding: "18px 22px",
                fontSize: 22,
                fontWeight: 550,
              }}
            >
              {s}
            </div>
            {i < steps.length - 1 && (
              <div style={{ textAlign: "center", color: "var(--muted)", padding: "6px 0", fontSize: 18 }}>↓</div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

export function Slide02Paradigm() {
  return (
    <section className="slide">
      <SlideHeader
        chapter="Why"
        page="P02"
        title="Beyond Language. Into Dynamics."
        subtitle="超越语言，走向动力学。"
      />
      <div className="grid-2" style={{ marginTop: 28 }}>
        <PathCard title="Language Intelligence" zh="语言智能" steps={left} accent="#64748B" />
        <PathCard title="Temporal Intelligence" zh="时序智能" steps={right} accent="#D92D35" />
      </div>
      <SlideChrome chapter="WHY" index={2} total={20} />
    </section>
  );
}

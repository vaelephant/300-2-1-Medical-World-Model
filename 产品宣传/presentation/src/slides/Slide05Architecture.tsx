import { SlideChrome } from "../components/SlideChrome";

const PARAMS = [
  { label: "模型参数", value: "473,300" },
  { label: "隐状态维度", value: "128" },
  { label: "临床特征", value: "10" },
  { label: "预测步长", value: "≤ 5" },
];

export function Slide05Architecture() {
  return (
    <section className="slide">
      <p className="eyebrow">Technology · P05</p>
      <h2 className="slide-title">Medical World Model Architecture</h2>
      <p className="slide-title-zh">医疗世界模型技术架构</p>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 280px", gap: 24, height: "calc(100% - 168px)", marginTop: 28 }}>
        <div className="arch-frame">
          <iframe title="MWM Architecture" src="/diagrams/mwm-core.html" />
        </div>
        <aside style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          {PARAMS.map((p) => (
            <div key={p.label} className="panel" style={{ padding: "18px 20px" }}>
              <div style={{ fontSize: 13, color: "var(--muted)", letterSpacing: "0.08em", textTransform: "uppercase" }}>
                {p.label}
              </div>
              <div style={{ marginTop: 6, fontSize: 34, fontWeight: 650, letterSpacing: "-0.02em" }}>{p.value}</div>
            </div>
          ))}
          <p className="note" style={{ marginTop: "auto" }}>
            O → D → P → U → C：观测编码、疾病动力学、临床解码、不确定性估计与概率校准。
          </p>
        </aside>
      </div>
      <SlideChrome chapter="TECHNOLOGY" index={5} />
    </section>
  );
}

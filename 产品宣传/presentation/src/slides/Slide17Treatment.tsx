import { SlideChrome } from "../components/SlideChrome";

const scenarios = [
  { id: "A", title: "无新增干预", tone: "#64748B" },
  { id: "B", title: "TACE 治疗条件", tone: "#D92D35" },
  { id: "C", title: "系统治疗条件", tone: "#527D83" },
];

export function Slide17Treatment() {
  return (
    <section className="slide">
      <p className="eyebrow">Application · P17</p>
      <h2 className="slide-title">Treatment Scenario Simulation</h2>
      <p className="slide-title-zh">治疗情景推演 · 相同历史、相同初始状态、不同假设干预</p>

      <div style={{ display: "grid", gridTemplateColumns: "1.2fr 0.8fr", gap: 28, height: "calc(100% - 168px)", marginTop: 28 }}>
        <div
          className="panel"
          style={{
            padding: 0,
            overflow: "hidden",
            display: "grid",
            gridTemplateRows: "auto 1fr",
          }}
        >
          <div style={{ padding: "16px 20px", borderBottom: "1px solid var(--line)", display: "flex", justifyContent: "space-between" }}>
            <strong>Clinical Experience · Treatment Simulation</strong>
            <span className="note">合成演示数据 · Research Only</span>
          </div>
          <div style={{ position: "relative", minHeight: 0, background: "#0B1220" }}>
            <img
              src="/screenshots/04-treatment-simulation.png"
              alt="Treatment scenario simulation"
              style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "top left", display: "block", opacity: 0.96 }}
            />
          </div>
        </div>

        <aside style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          {scenarios.map((s) => (
            <div key={s.id} className="panel" style={{ borderLeft: `4px solid ${s.tone}` }}>
              <div style={{ fontSize: 13, color: "var(--muted)", letterSpacing: "0.1em" }}>SCENARIO {s.id}</div>
              <div style={{ marginTop: 6, fontSize: 24, fontWeight: 600 }}>{s.title}</div>
            </div>
          ))}
          <div className="panel" style={{ flex: 1 }}>
            <h3>强调</h3>
            <p style={{ margin: 0 }}>
              三条轨迹从同一初始节点出发，在统一坐标轴上比较未来临床指标。情景推演属于模型条件预测，
              <strong style={{ color: "var(--ink)" }}>不用于治疗方案优劣排名或临床处方推荐</strong>。
            </p>
          </div>
        </aside>
      </div>
      <SlideChrome chapter="APPLICATION" index={17} />
    </section>
  );
}

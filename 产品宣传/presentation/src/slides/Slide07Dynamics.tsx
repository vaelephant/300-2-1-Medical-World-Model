import { SlideChrome } from "../components/SlideChrome";

export function Slide07Dynamics() {
  return (
    <section className="slide">
      <p className="eyebrow">Technology · P07</p>
      <h2 className="slide-title">Learning How Disease Evolves.</h2>
      <p className="slide-title-zh">学习疾病如何演化 · Controlled Neural ODE</p>

      <div style={{ display: "grid", gridTemplateColumns: "1.35fr 0.65fr", gap: 28, height: "calc(100% - 168px)", marginTop: 28 }}>
        <div className="arch-frame">
          <iframe title="Neural ODE Dynamics" src="/diagrams/neural-ode.html" />
        </div>

        <aside style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div className="panel">
            <h3>核心公式</h3>
            <p className="formula" style={{ margin: "18px 0 8px" }}>
              dz/dt = f<sub>θ</sub>(z, a)
            </p>
            <p className="formula" style={{ fontSize: 22 }}>
              z(t+Δt) = z(t) + ∫ f<sub>θ</sub>(z(s), a) ds
            </p>
          </div>
          <div className="panel" style={{ flex: 1 }}>
            <h3>符号</h3>
            <ul style={{ margin: "8px 0 0", paddingLeft: 18 }}>
              <li>
                <strong style={{ color: "var(--ink)" }}>z</strong>：患者隐状态
              </li>
              <li>
                <strong style={{ color: "var(--ink)" }}>a</strong>：治疗条件
              </li>
              <li>
                <strong style={{ color: "var(--ink)" }}>Δt</strong>：状态演化时间
              </li>
              <li>
                <strong style={{ color: "var(--ink)" }}>fθ</strong>：训练得到的神经向量场
              </li>
            </ul>
            <p className="note" style={{ marginTop: 18 }}>
              不同治疗条件会形成假设性轨迹分叉；属于条件预测，不代表已验证的治疗因果效应。
            </p>
          </div>
        </aside>
      </div>
      <SlideChrome chapter="TECHNOLOGY" index={7} />
    </section>
  );
}

import { SlideChrome } from "../components/SlideChrome";
import { SlideHeader } from "../components/SlideHeader";

const bullets = ["患者历史观测", "临床指标变化", "治疗事件", "128 维患者隐状态", "高维状态空间投影"];

export function Slide15Journey() {
  return (
    <section className="slide">
      <SlideHeader chapter="Application" page="P15" title="Patient Journey" subtitle="患者全病程状态建模" />
      <div style={{ display: "grid", gridTemplateColumns: "1.35fr 0.65fr", gap: 24, height: "calc(100% - 168px)", marginTop: 24 }}>
        <div className="panel" style={{ padding: 0, overflow: "hidden" }}>
          <div style={{ padding: "14px 18px", borderBottom: "1px solid var(--line)", display: "flex", justifyContent: "space-between" }}>
            <strong>Clinical Experience · Patient Journey / Disease Evolution</strong>
            <span className="note">合成演示 · Research Only</span>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", height: "calc(100% - 49px)" }}>
            <img src="/screenshots/01-patient-journey.png" alt="Patient journey" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            <img src="/screenshots/02-disease-evolution.png" alt="Disease evolution" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          </div>
        </div>
        <aside style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {bullets.map((b) => (
            <div key={b} className="panel" style={{ padding: "16px 18px", fontSize: 18 }}>
              {b}
            </div>
          ))}
          <p className="note" style={{ marginTop: "auto" }}>
            将分散的临床记录组织为连续的患者状态表达。
          </p>
        </aside>
      </div>
      <SlideChrome chapter="APPLICATION" index={15} total={20} />
    </section>
  );
}

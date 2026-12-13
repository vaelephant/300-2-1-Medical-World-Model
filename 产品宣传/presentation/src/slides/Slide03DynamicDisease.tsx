import { PatientTimeline } from "../components/PatientTimeline";
import { SlideChrome } from "../components/SlideChrome";
import { SlideHeader } from "../components/SlideHeader";

const points = [
  "患者状态随时间变化",
  "临床观测不完整、不规则",
  "治疗条件与疾病演化相关",
  "未来病情存在不确定性",
];

export function Slide03DynamicDisease() {
  return (
    <section className="slide">
      <SlideHeader
        chapter="Why"
        page="P03"
        title="Disease Is a Dynamic Process."
        subtitle="疾病是一个持续演化的过程。"
      />
      <div style={{ display: "grid", gridTemplateColumns: "1fr 320px", gap: 24, height: "calc(100% - 168px)", marginTop: 24 }}>
        <div className="panel" style={{ padding: 12 }}>
          <PatientTimeline />
        </div>
        <aside style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {points.map((p) => (
            <div key={p} className="panel" style={{ padding: "18px 20px", fontSize: 20, lineHeight: 1.45 }}>
              {p}
            </div>
          ))}
        </aside>
      </div>
      <SlideChrome chapter="WHY" index={3} total={20} />
    </section>
  );
}

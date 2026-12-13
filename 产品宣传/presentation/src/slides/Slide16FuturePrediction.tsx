import { SlideChrome } from "../components/SlideChrome";
import { SlideHeader } from "../components/SlideHeader";

const steps = ["选择当前观测节点", "设置预测时间间隔", "设置预测步长", "预测未来临床指标", "展示 80 / 90 / 95% 区间"];

export function Slide16FuturePrediction() {
  return (
    <section className="slide">
      <SlideHeader
        chapter="Application"
        page="P16"
        title="Future Disease Prediction"
        subtitle="未来病情预测"
      />
      <div style={{ display: "grid", gridTemplateColumns: "1.35fr 0.65fr", gap: 24, height: "calc(100% - 168px)", marginTop: 24 }}>
        <div className="panel" style={{ padding: 0, overflow: "hidden" }}>
          <div style={{ padding: "14px 18px", borderBottom: "1px solid var(--line)", display: "flex", justifyContent: "space-between" }}>
            <strong>Clinical Experience · Future Prediction</strong>
            <span className="note">合成演示 · Research Only</span>
          </div>
          <img
            src="/screenshots/03-future-prediction.png"
            alt="Future prediction"
            style={{ width: "100%", height: "calc(100% - 49px)", objectFit: "cover", objectPosition: "top" }}
          />
        </div>
        <aside style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {steps.map((s, i) => (
            <div key={s} className="panel" style={{ padding: "16px 18px", display: "flex", gap: 12, alignItems: "center" }}>
              <span style={{ color: "var(--brand)", fontWeight: 700 }}>{String(i + 1).padStart(2, "0")}</span>
              <span style={{ fontSize: 18 }}>{s}</span>
            </div>
          ))}
          <p className="note" style={{ marginTop: "auto" }}>
            从记录患者过去，走向计算患者可能的未来。
          </p>
        </aside>
      </div>
      <SlideChrome chapter="APPLICATION" index={16} total={20} />
    </section>
  );
}

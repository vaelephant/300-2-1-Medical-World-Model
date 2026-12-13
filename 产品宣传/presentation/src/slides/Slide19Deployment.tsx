import { SlideChrome } from "../components/SlideChrome";
import { SlideHeader } from "../components/SlideHeader";

export function Slide19Deployment() {
  return (
    <section className="slide">
      <SlideHeader
        chapter="Future"
        page="P19"
        title="From Clinical Data to Clinical Intelligence"
        subtitle="从医疗数据到临床智能 · Target Deployment Architecture"
      />
      <div style={{ display: "grid", gridTemplateColumns: "1fr 300px", gap: 20, height: "calc(100% - 168px)", marginTop: 20 }}>
        <div className="arch-frame">
          <iframe title="Hospital deployment architecture" src="/diagrams/hospital-deploy.html" />
        </div>
        <aside className="panel" style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <div>
            <div style={{ fontSize: 13, color: "var(--brand)", letterSpacing: "0.1em" }}>STATUS</div>
            <p style={{ margin: "8px 0 0", fontSize: 18, lineHeight: 1.5 }}>
              研究版训练、封装、推理及演示闭环已完成。
            </p>
          </div>
          <div>
            <div style={{ fontSize: 13, color: "var(--muted)", letterSpacing: "0.1em" }}>NEXT</div>
            <p style={{ margin: "8px 0 0", fontSize: 18, lineHeight: 1.5, color: "var(--muted)" }}>
              医院真实数据接入、临床验证及各平台全面集成属于后续建设。
            </p>
          </div>
          <p className="note" style={{ marginTop: "auto" }}>
            数据工厂提供时序训练数据；知识工程服务上层应用，不直接作为动力学训练输入。
          </p>
        </aside>
      </div>
      <SlideChrome chapter="FUTURE" index={19} total={20} />
    </section>
  );
}

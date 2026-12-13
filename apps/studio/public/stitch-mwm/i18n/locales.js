/**
 * TSD · MWM 1.0 — Clinical Experience locale strings
 * Modes: bilingual (default) | en | zh
 */
window.MWM_I18N_STRINGS = {
  // —— Chrome ——
  "chrome.presentation": {
    en: "Presentation Mode",
    zh: "演示模式",
  },
  "chrome.studio": { en: "Studio", zh: "工作室台" },
  "chrome.brand.en": { en: "Medical World Model", zh: "Medical World Model" },
  "chrome.brand.zh": { en: "医疗世界模型", zh: "医疗世界模型" },
  "chrome.origin": {
    en: "Origin t₀: 2025-11-14",
    zh: "起点 t₀：2025-11-14",
  },
  "chrome.synthetic": { en: "Synthetic Patient", zh: "合成患者" },
  "chrome.research": { en: "Research Use Only", zh: "仅供研究使用" },
  "chrome.lang": { en: "Language", zh: "语言" },
  "chrome.mode.bilingual": { en: "双语", zh: "双语" },
  "chrome.mode.en": { en: "EN", zh: "EN" },
  "chrome.mode.zh": { en: "中文", zh: "中文" },
  "chrome.patient.meta": {
    en: "Male · 58y · HCC",
    zh: "男 · 58岁 · 肝细胞癌",
  },

  // —— Nav ——
  "nav.journey": { en: "Patient Journey", zh: "患者全病程" },
  "nav.evolution": { en: "Disease Evolution", zh: "疾病演化建模" },
  "nav.prediction": { en: "Future Prediction", zh: "未来病情预测" },
  "nav.simulation": { en: "Treatment Simulation", zh: "治疗情景推演" },
  "nav.update": { en: "Digital Twin Update", zh: "数字孪生更新" },

  // —— Scene 01 ——
  "journey.title": {
    en: "Understanding the Patient.",
    zh: "理解患者。",
  },
  "journey.subtitle": {
    en: "Reconstruct disease state from longitudinal patient data.",
    zh: "从患者全病程数据中重建疾病状态。",
  },
  "journey.badge": {
    en: "SYNTHETIC PATIENT · ILLUSTRATIVE DATA",
    zh: "合成患者 · 演示数据",
  },
  "journey.context": { en: "Patient Context", zh: "患者背景" },
  "journey.diagnosis": { en: "Diagnosis", zh: "诊断" },
  "journey.diagnosis.value": {
    en: "Hepatocellular Carcinoma",
    zh: "肝细胞癌",
  },
  "journey.etiology": { en: "Etiology / Reserve", zh: "病因 / 肝储备" },
  "journey.observations": { en: "Observations", zh: "观测" },
  "journey.observations.value": {
    en: "14 Visits · 24 mo",
    zh: "14 次访视 · 24 个月",
  },
  "journey.treatments": { en: "Treatments", zh: "治疗" },
  "journey.treatments.value": {
    en: "2 Recorded Events",
    zh: "2 次记录事件",
  },
  "journey.history": { en: "Longitudinal History", zh: "纵向病程" },
  "journey.obs01": {
    en: "Baseline cirrhosis & surveillance",
    zh: "基线肝硬化与监测",
  },
  "journey.tx01": {
    en: "Hepatic resection + Entecavir",
    zh: "肝切除 + 恩替卡韦",
  },
  "journey.obs07": {
    en: "Post-op biomarker follow-up",
    zh: "术后生物标志物随访",
  },
  "journey.obs11": {
    en: "Serum AFP & PIVKA-II elevation",
    zh: "血清 AFP 与 PIVKA-II 升高",
  },
  "journey.current": {
    en: "Current encoded digital twin state",
    zh: "当前编码的数字孪生状态",
  },
  "journey.completeness": { en: "Data Completeness", zh: "数据完整度" },
  "journey.anatomy": {
    en: "Anatomical Digital Twin",
    zh: "解剖学数字孪生",
  },
  "journey.anatomy.sub": {
    en: "Hepatic target organ state · Coronal reference",
    zh: "肝脏靶器官状态 · 冠状位参考",
  },
  "journey.anatomy.foot": {
    en: "Anatomical reference only · No localized lesion inference",
    zh: "仅解剖学参考 · 不做局部病灶推断",
  },
  "journey.obs.panel": {
    en: "Current Observations & State Encoding",
    zh: "当前观测与状态编码",
  },
  "journey.obs.panel.sub": {
    en: "Multimodal clinical features mapped to 128-D latent vector",
    zh: "多模态临床特征映射至 128 维隐状态向量",
  },
  "journey.latent": {
    en: "Patient State Encoding",
    zh: "患者状态编码",
  },
  "journey.timeline": {
    en: "Longitudinal Patient Timeline",
    zh: "患者全病程时间轴",
  },
  "journey.timeline.sub": {
    en: "Historical Observations · Treatment Events · Future Simulation Horizon",
    zh: "历史观测 · 治疗事件 · 未来仿真区间",
  },
  "journey.legend.obs": { en: "Observation", zh: "观测" },
  "journey.legend.tx": { en: "Treatment", zh: "治疗" },
  "journey.legend.current": { en: "Current State t₀", zh: "当前状态 t₀" },
  "journey.legend.future": { en: "Future Region", zh: "未来区间" },
  "journey.hepatic": { en: "Hepatic Parenchyma", zh: "肝实质" },
  "journey.portal": { en: "Portal Venous Axis", zh: "门静脉轴" },
  "journey.biliary": { en: "Biliary & Metabolic Axis", zh: "胆道与代谢轴" },

  // —— Scene 02 ——
  "evolution.title": {
    en: "Understanding Disease Through Dynamics.",
    zh: "通过动力学理解疾病。",
  },
  "evolution.subtitle": {
    en: "Understand how disease state evolves over time.",
    zh: "理解疾病状态随时间的演化。",
  },
  "evolution.badge": {
    en: "SYNTHETIC PATIENT · CONTINUOUS NEURAL ODE",
    zh: "合成患者 · 连续神经 ODE",
  },
  "evolution.pca": {
    en: "Latent State-Space Trajectory (2D PCA Projection)",
    zh: "隐状态空间轨迹（二维 PCA 投影）",
  },
  "evolution.pca.sub": {
    en: "PCA coordinates represent mathematical latent-state projections, not disease severity or clinical risk.",
    zh: "PCA 坐标表示隐状态的数学投影，不代表疾病严重度或临床风险。",
  },
  "evolution.legend.hist": { en: "Historical States", zh: "历史状态" },
  "evolution.legend.current": { en: "Current State z(t₀)", zh: "当前状态 z(t₀)" },
  "evolution.legend.future": { en: "Future Trajectory", zh: "未来轨迹" },

  // —— Scene 03 ——
  "prediction.title": {
    en: "Seeing the Possible Future.",
    zh: "看见可能的未来。",
  },
  "prediction.subtitle": {
    en: "Forecast future patient state and its uncertainty.",
    zh: "预测未来患者状态及其不确定性。",
  },
  "prediction.horizon": { en: "Horizon:", zh: "预测步数：" },
  "prediction.interval": { en: "Interval:", zh: "时间间隔：" },
  "prediction.calibration": { en: "Calibration:", zh: "区间方法：" },
  "prediction.steps3": { en: "3 Steps", zh: "3 步" },
  "prediction.steps5": { en: "5 Steps", zh: "5 步" },
  "prediction.historical": { en: "Historical", zh: "历史" },
  "prediction.mean": { en: "Predicted Mean", zh: "预测均值" },
  "prediction.bands": {
    en: "80% / 90% / 95% Predictive Intervals",
    zh: "80% / 90% / 95% 预测区间",
  },
  "prediction.markers": { en: "Clinical Markers", zh: "临床指标" },

  // —— Scene 04 ——
  "simulation.title": {
    en: "One Patient. Multiple Possible Futures.",
    zh: "同一个患者，不同的未来。",
  },
  "simulation.subtitle": {
    en: "One patient. Multiple possible futures.",
    zh: "同一个患者，不同的未来。",
  },
  "simulation.shared": { en: "Shared Origin t₀:", zh: "共享起点 t₀：" },
  "simulation.overlay": { en: "Overlay View", zh: "叠加视图" },
  "simulation.split": { en: "Split View", zh: "分栏视图" },
  "simulation.disclaimer": {
    en: "Hypothetical Simulation · Not a Treatment Recommendation.",
    zh: "假设情景推演，不构成治疗推荐。",
  },
  "simulation.disclaimer.zh": {
    en: "假设情景推演，不构成治疗推荐。",
    zh: "假设情景推演，不构成治疗推荐。",
  },
  "simulation.colors": {
    en: "Colors identify scenario conditions only, not clinical quality or ranking.",
    zh: "颜色仅用于区分情景条件，不代表疗效优劣或排序。",
  },
  "simulation.scenario.a": {
    en: "Scenario A · No New Intervention",
    zh: "情景 A · 无新干预",
  },
  "simulation.scenario.b": {
    en: "Scenario B · TACE",
    zh: "情景 B · TACE",
  },
  "simulation.scenario.c": {
    en: "Scenario C · Systemic Therapy",
    zh: "情景 C · 系统治疗",
  },

  // —— Scene 05 ——
  "update.title": {
    en: "A Digital Twin That Evolves With the Patient.",
    zh: "随患者演化的数字孪生。",
  },
  "update.subtitle": {
    en: "A digital twin that evolves with real patient observations.",
    zh: "随患者真实观测持续更新的数字孪生。",
  },
  "update.frozen": {
    en: "State assimilation only · Model weights frozen",
    zh: "仅状态同化 · 模型权重冻结",
  },
  "update.reveal": {
    en: "Reveal Next Observation",
    zh: "加载下一次随访观测",
  },
  "update.reveal.bi": {
    en: "Reveal Next Observation · 加载下一次随访观测",
    zh: "加载下一次随访观测 · Reveal Next Observation",
  },
  "update.chart": {
    en: "Longitudinal State Assimilation & Re-Forecast (AFP · ng/mL)",
    zh: "纵向状态同化与再预测（AFP · ng/mL）",
  },
  "update.chart.sub": {
    en: "Comparing prior prediction from t₀ against newly revealed follow-up observation at t₁",
    zh: "对比 t₀ 先验预测与 t₁ 新揭示的随访观测",
  },
  "update.legend.hist": { en: "Historical", zh: "历史" },
  "update.legend.original": { en: "Original Prediction", zh: "原始预测" },
  "update.legend.updated": { en: "Updated Prediction", zh: "更新后预测" },
  "update.loop": {
    en: "Continuous Assimilation Loop",
    zh: "持续同化闭环",
  },
  "update.loop.sub": {
    en: "Observe → Update → Predict → Follow-up",
    zh: "观测 → 更新 → 预测 → 随访",
  },

  // —— Presentation controller ——
  "pres.journey": { en: "Patient Journey (10s)", zh: "患者全病程（10秒）" },
  "pres.evolution": {
    en: "Disease Evolution (15s)",
    zh: "疾病演化（15秒）",
  },
  "pres.prediction": {
    en: "Future Prediction (20s)",
    zh: "未来预测（20秒）",
  },
  "pres.simulation": {
    en: "Treatment Simulation (25s)",
    zh: "治疗推演（25秒）",
  },
  "pres.update": {
    en: "Digital Twin Update (10s)",
    zh: "数字孪生更新（10秒）",
  },
  "pres.exit": { en: "Exit", zh: "退出" },
}

export type SceneId =
  | "s1"
  | "s2"
  | "s3"
  | "s4"
  | "s5"
  | "s6"
  | "s7"
  | "s8";

export type NarrationSegment = {
  id: SceneId;
  file: string;
  text: string;
};

export const NARRATION: NarrationSegment[] = [
  {
    id: "s1",
    file: "voiceover/s1.mp3",
    text: "疾病不是一张静态片子。它在时间里演化。",
  },
  {
    id: "s2",
    file: "voiceover/s2.mp3",
    text: "医疗世界模型，学的是患者疾病状态如何随时间与干预变化——它输出的不是一段回答，而是可校准的未来轨迹。",
  },
  {
    id: "s3",
    file: "voiceover/s3.mp3",
    text: "结构很清楚：先编码现实，再模拟演化，最后给出带不确定性的预测。",
  },
  {
    id: "s4",
    file: "voiceover/s4.mp3",
    text: "落到门诊，它不是演示幻灯，而是全病程随访工作台——医生按闭环处理：对照预测、导入检验、必要时做方案推演。",
  },
  {
    id: "s5",
    file: "voiceover/s5.mp3",
    text: "每一次随访检验，都在校正数字孪生：看见原预测，看见实测，再重估下一窗口——AFP 与 PIVKA，可以一起看。",
  },
  {
    id: "s6",
    file: "voiceover/s6.mp3",
    text: "预测给出的是区间，不是一句断言——用来组织复诊节奏，和患者把不确定性说清楚。",
  },
  {
    id: "s7",
    file: "voiceover/s7.mp3",
    text: "不是每个患者都要做方案对照——待查先定性，稳定则随访，真正需要决策时再推演。",
  },
  {
    id: "s8",
    file: "voiceover/s8.mp3",
    text: "医疗世界模型，进入全病程随访。DR.SeeK · MWM 1.0。",
  },
];

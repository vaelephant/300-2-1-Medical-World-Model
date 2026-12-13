#!/usr/bin/env node
/**
 * Generate Chinese VO with edge-tts (XiaoxiaoNeural), fallback to macOS say.
 */
import { execFileSync, spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");
const outDir = path.join(root, "public", "voiceover");

const SEGMENTS = [
  { id: "s1", text: "疾病不是一张静态片子。它在时间里演化。" },
  {
    id: "s2",
    text: "医疗世界模型，学的是患者疾病状态如何随时间与干预变化——它输出的不是一段回答，而是可校准的未来轨迹。",
  },
  {
    id: "s3",
    text: "结构很清楚：先编码现实，再模拟演化，最后给出带不确定性的预测。",
  },
  {
    id: "s4",
    text: "落到门诊，它不是演示幻灯，而是全病程随访工作台——医生按闭环处理：对照预测、导入检验、必要时做方案推演。",
  },
  {
    id: "s5",
    text: "每一次随访检验，都在校正数字孪生：看见原预测，看见实测，再重估下一窗口——AFP 与 PIVKA，可以一起看。",
  },
  {
    id: "s6",
    text: "预测给出的是区间，不是一句断言——用来组织复诊节奏，和患者把不确定性说清楚。",
  },
  {
    id: "s7",
    text: "不是每个患者都要做方案对照——待查先定性，稳定则随访，真正需要决策时再推演。",
  },
  {
    id: "s8",
    text: "医疗世界模型，进入全病程随访。DR.SeeK · MWM 1.0。",
  },
];

const EDGE_VOICE = process.env.MWM_EDGE_VOICE || "zh-CN-XiaoxiaoNeural";
const EDGE_RATE = process.env.MWM_EDGE_RATE || "-6%";
const MAC_VOICE = process.env.MWM_TTS_VOICE || "Tingting";
const MAC_RATE = process.env.MWM_TTS_RATE || "165";

function edgeAvailable() {
  const py = spawnSync("python3", ["-c", "import edge_tts; print('ok')"], {
    encoding: "utf8",
  });
  return py.status === 0;
}

function which(cmd) {
  const r = spawnSync("which", [cmd], { encoding: "utf8" });
  return r.status === 0 ? r.stdout.trim() : "";
}

function genEdge(text, outMp3) {
  const script = `
import asyncio, edge_tts
async def main():
    communicate = edge_tts.Communicate(${JSON.stringify(text)}, ${JSON.stringify(EDGE_VOICE)}, rate=${JSON.stringify(EDGE_RATE)})
    await communicate.save(${JSON.stringify(outMp3)})
asyncio.run(main())
`;
  execFileSync("python3", ["-c", script], { stdio: "inherit" });
}

function genSay(text, outMp3) {
  const aiff = outMp3.replace(/\.mp3$/, ".aiff");
  execFileSync("say", ["-v", MAC_VOICE, "-r", MAC_RATE, "-o", aiff, text], {
    stdio: "inherit",
  });
  if (which("ffmpeg")) {
    execFileSync(
      "ffmpeg",
      ["-y", "-i", aiff, "-codec:a", "libmp3lame", "-qscale:a", "4", outMp3],
      { stdio: "inherit" },
    );
    fs.unlinkSync(aiff);
  } else {
    fs.renameSync(aiff, outMp3);
  }
}

function main() {
  fs.mkdirSync(outDir, { recursive: true });
  const useEdge = edgeAvailable();
  console.log(
    `TTS engine: ${useEdge ? "edge-tts " + EDGE_VOICE : "macOS say " + MAC_VOICE}`,
  );

  for (const seg of SEGMENTS) {
    const out = path.join(outDir, `${seg.id}.mp3`);
    console.log(`→ ${seg.id}`);
    if (useEdge) {
      genEdge(seg.text, out);
    } else {
      genSay(seg.text, out);
    }
  }

  console.log("Done:", outDir);
}

main();

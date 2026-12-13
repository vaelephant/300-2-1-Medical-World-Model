import { useEffect, useMemo, useState } from "react";
import "./styles/deck.css";
import { Slide01Cover } from "./slides/Slide01Cover";
import { Slide02Paradigm } from "./slides/Slide02Paradigm";
import { Slide03DynamicDisease } from "./slides/Slide03DynamicDisease";
import { Slide04Definition } from "./slides/Slide04Definition";
import { Slide05Architecture } from "./slides/Slide05Architecture";
import { Slide06LatentState } from "./slides/Slide06LatentState";
import { Slide07Dynamics } from "./slides/Slide07Dynamics";
import { Slide08Prediction } from "./slides/Slide08Prediction";
import { Slide09Dataset } from "./slides/Slide09Dataset";
import { Slide10Training } from "./slides/Slide10Training";
import { Slide11Studio } from "./slides/Slide11Studio";
import { Slide12MultiHorizon } from "./slides/Slide12MultiHorizon";
import { Slide13Calibration } from "./slides/Slide13Calibration";
import { Slide14DigitalTwin } from "./slides/Slide14DigitalTwin";
import { Slide15Journey } from "./slides/Slide15Journey";
import { Slide16FuturePrediction } from "./slides/Slide16FuturePrediction";
import { Slide17Treatment } from "./slides/Slide17Treatment";
import { Slide18TwinUpdate } from "./slides/Slide18TwinUpdate";
import { Slide19Deployment } from "./slides/Slide19Deployment";
import { Slide20Closing } from "./slides/Slide20Closing";

const SLIDES = [
  { id: "p01", label: "P01 封面", node: <Slide01Cover /> },
  { id: "p02", label: "P02 范式", node: <Slide02Paradigm /> },
  { id: "p03", label: "P03 动态疾病", node: <Slide03DynamicDisease /> },
  { id: "p04", label: "P04 定义", node: <Slide04Definition /> },
  { id: "p05", label: "P05 架构", node: <Slide05Architecture /> },
  { id: "p06", label: "P06 隐状态", node: <Slide06LatentState /> },
  { id: "p07", label: "P07 动力学", node: <Slide07Dynamics /> },
  { id: "p08", label: "P08 预测", node: <Slide08Prediction /> },
  { id: "p09", label: "P09 数据集", node: <Slide09Dataset /> },
  { id: "p10", label: "P10 训练体系", node: <Slide10Training /> },
  { id: "p11", label: "P11 Studio", node: <Slide11Studio /> },
  { id: "p12", label: "P12 多步预测", node: <Slide12MultiHorizon /> },
  { id: "p13", label: "P13 校准", node: <Slide13Calibration /> },
  { id: "p14", label: "P14 数字孪生", node: <Slide14DigitalTwin /> },
  { id: "p15", label: "P15 全病程", node: <Slide15Journey /> },
  { id: "p16", label: "P16 未来预测", node: <Slide16FuturePrediction /> },
  { id: "p17", label: "P17 治疗推演", node: <Slide17Treatment /> },
  { id: "p18", label: "P18 孪生更新", node: <Slide18TwinUpdate /> },
  { id: "p19", label: "P19 落地架构", node: <Slide19Deployment /> },
  { id: "p20", label: "P20 结束", node: <Slide20Closing /> },
] as const;

function useStageScale() {
  const [scale, setScale] = useState(1);
  useEffect(() => {
    const update = () => {
      const sx = window.innerWidth / 1920;
      const sy = window.innerHeight / 1080;
      setScale(Math.min(sx, sy));
    };
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);
  return scale;
}

export default function App() {
  const [index, setIndex] = useState(0);
  const scale = useStageScale();
  const total = SLIDES.length;
  const current = SLIDES[index];

  const jumpMap = useMemo(
    () => Object.fromEntries(SLIDES.map((s, i) => [s.id, i])) as Record<string, number>,
    [],
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight" || e.key === "PageDown" || e.key === " ") {
        e.preventDefault();
        setIndex((i) => Math.min(total - 1, i + 1));
      } else if (e.key === "ArrowLeft" || e.key === "PageUp") {
        e.preventDefault();
        setIndex((i) => Math.max(0, i - 1));
      } else if (e.key === "Home") {
        setIndex(0);
      } else if (e.key === "End") {
        setIndex(total - 1);
      } else if (e.key.toLowerCase() === "f") {
        if (!document.fullscreenElement) void document.documentElement.requestFullscreen();
        else void document.exitFullscreen();
      } else if (e.key === "g") {
        const raw = window.prompt(`跳转到页码 (1-${total})`);
        const n = Number(raw);
        if (Number.isFinite(n) && n >= 1 && n <= total) setIndex(n - 1);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [total]);

  useEffect(() => {
    const applyHash = () => {
      const hash = window.location.hash.replace("#", "");
      if (hash && jumpMap[hash] != null) setIndex(jumpMap[hash]);
    };
    applyHash();
    window.addEventListener("hashchange", applyHash);
    return () => window.removeEventListener("hashchange", applyHash);
  }, [jumpMap]);

  useEffect(() => {
    const next = `#${current.id}`;
    if (window.location.hash !== next) {
      window.history.replaceState(null, "", next);
    }
  }, [current.id]);

  return (
    <div className="deck-shell">
      <div className="deck-stage" style={{ transform: `translate(-50%, -50%) scale(${scale})` }}>
        {current.node}
      </div>
      <div className="hud" aria-label="deck controls">
        <button type="button" onClick={() => setIndex((i) => Math.max(0, i - 1))} aria-label="prev">
          ←
        </button>
        <span>
          {current.label} · {index + 1}/{total}
        </span>
        <button type="button" onClick={() => setIndex((i) => Math.min(total - 1, i + 1))} aria-label="next">
          →
        </button>
        <button type="button" onClick={() => void document.documentElement.requestFullscreen()}>
          F
        </button>
        <button
          type="button"
          onClick={() => {
            const raw = window.prompt(`跳转到页码 (1-${total})`);
            const n = Number(raw);
            if (Number.isFinite(n) && n >= 1 && n <= total) setIndex(n - 1);
          }}
        >
          G
        </button>
      </div>
    </div>
  );
}

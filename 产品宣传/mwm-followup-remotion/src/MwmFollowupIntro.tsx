import React from "react";
import { AbsoluteFill, Sequence, staticFile } from "remotion";
import { Audio } from "@remotion/media";
import { S01_ColdOpen } from "./scenes/S01_ColdOpen";
import { S02_WorldModelDef } from "./scenes/S02_WorldModelDef";
import { S03_ODP } from "./scenes/S03_ODP";
import { S04_ProductShell } from "./scenes/S04_ProductShell";
import { S05_Assimilation } from "./scenes/S05_Assimilation";
import { S06_Forecast } from "./scenes/S06_Forecast";
import { S07_ScenarioGate } from "./scenes/S07_ScenarioGate";
import { S08_Close } from "./scenes/S08_Close";
import { NARRATION } from "./narration";
import { SCENE_MIN_FRAMES } from "./theme";

export type IntroProps = {
  segmentFrames: number[];
  hasVoiceover: boolean;
};

const SCENES = [
  S01_ColdOpen,
  S02_WorldModelDef,
  S03_ODP,
  S04_ProductShell,
  S05_Assimilation,
  S06_Forecast,
  S07_ScenarioGate,
  S08_Close,
] as const;

const SCENE_NAMES = [
  "S1 Cold open",
  "S2 World model",
  "S3 ODP",
  "S4 Product shell",
  "S5 Assimilation",
  "S6 Forecast",
  "S7 Scenario gate",
  "S8 Close",
] as const;

export const defaultSegmentFrames = Object.values(SCENE_MIN_FRAMES);

export const MwmFollowupIntro: React.FC<IntroProps> = ({
  segmentFrames,
  hasVoiceover,
}) => {
  let cursor = 0;

  return (
    <AbsoluteFill>
      {SCENES.map((Scene, i) => {
        const from = cursor;
        const durationInFrames = segmentFrames[i] ?? defaultSegmentFrames[i];
        cursor += durationInFrames;
        return (
          <Sequence
            key={SCENE_NAMES[i]}
            name={SCENE_NAMES[i]}
            from={from}
            durationInFrames={durationInFrames}
            premountFor={30}
          >
            <Scene />
            {hasVoiceover ? (
              <Audio src={staticFile(NARRATION[i].file)} volume={1} />
            ) : null}
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};

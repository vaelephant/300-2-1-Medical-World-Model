import React from "react";
import {
  AbsoluteFill,
  CalculateMetadataFunction,
  Composition,
  Sequence,
  staticFile,
} from "remotion";
import {
  MwmFollowupIntro,
  defaultSegmentFrames,
  type IntroProps,
} from "./MwmFollowupIntro";
import { NARRATION } from "./narration";
import { getAudioDuration } from "./get-audio-duration";
import { S01_ColdOpen } from "./scenes/S01_ColdOpen";
import { S02_WorldModelDef } from "./scenes/S02_WorldModelDef";
import { S03_ODP } from "./scenes/S03_ODP";
import { S04_ProductShell } from "./scenes/S04_ProductShell";
import { S05_Assimilation } from "./scenes/S05_Assimilation";
import { S08_Close } from "./scenes/S08_Close";
import {
  AUDIO_PAD_FRAMES,
  END_HOLD_FRAMES,
  FPS,
  HEIGHT,
  SCENE_MIN_FRAMES,
  WIDTH,
} from "./theme";
import "./fonts";

const mins = Object.values(SCENE_MIN_FRAMES);

const calculateMetadata: CalculateMetadataFunction<IntroProps> = async () => {
  let hasVoiceover = true;
  const durationsSec: number[] = [];

  for (const segment of NARRATION) {
    try {
      const sec = await getAudioDuration(staticFile(segment.file));
      durationsSec.push(sec);
    } catch {
      hasVoiceover = false;
      break;
    }
  }

  const segmentFrames = hasVoiceover
    ? durationsSec.map((sec, i) =>
        Math.max(mins[i], Math.ceil(sec * FPS) + AUDIO_PAD_FRAMES),
      )
    : [...defaultSegmentFrames];

  if (hasVoiceover) {
    segmentFrames[segmentFrames.length - 1] += END_HOLD_FRAMES;
  }

  return {
    durationInFrames: segmentFrames.reduce((a, b) => a + b, 0),
    props: {
      segmentFrames,
      hasVoiceover,
    },
  };
};

const LOOP_45_SCENES = [
  { name: "S1", Scene: S01_ColdOpen, seconds: 5 },
  { name: "S2", Scene: S02_WorldModelDef, seconds: 8 },
  { name: "S3", Scene: S03_ODP, seconds: 6 },
  { name: "S4", Scene: S04_ProductShell, seconds: 8 },
  { name: "S5", Scene: S05_Assimilation, seconds: 8 },
  { name: "S8", Scene: S08_Close, seconds: 10 },
] as const;

const MwmFollowupIntro45: React.FC = () => {
  let cursor = 0;
  return (
    <AbsoluteFill>
      {LOOP_45_SCENES.map(({ name, Scene, seconds }) => {
        const from = cursor;
        const durationInFrames = seconds * FPS;
        cursor += durationInFrames;
        return (
          <Sequence
            key={name}
            name={`45s ${name}`}
            from={from}
            durationInFrames={durationInFrames}
            premountFor={20}
          >
            <Scene />
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};

export const MyComposition: React.FC = () => {
  return (
    <>
      <Composition
        id="MwmFollowupIntro"
        component={MwmFollowupIntro}
        durationInFrames={2250}
        fps={FPS}
        width={WIDTH}
        height={HEIGHT}
        defaultProps={{
          segmentFrames: defaultSegmentFrames,
          hasVoiceover: false,
        }}
        calculateMetadata={calculateMetadata}
      />
      <Composition
        id="MwmFollowupIntro45s"
        component={MwmFollowupIntro45}
        durationInFrames={45 * FPS}
        fps={FPS}
        width={WIDTH}
        height={HEIGHT}
      />
    </>
  );
};

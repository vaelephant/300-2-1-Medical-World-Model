import React from "react";
import { AbsoluteFill, Interactive, interpolate, useCurrentFrame } from "remotion";
import { SceneShell } from "../shared/SceneShell";
import { BrandMark } from "../shared/BrandMark";
import { COLORS } from "../theme";
import { fontSans } from "../fonts";
import { easeOut } from "../shared/easing";

export const S08_Close: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <SceneShell chip="Research Release">
      <AbsoluteFill
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "center",
          textAlign: "center",
          gap: 28,
          padding: 80,
        }}
      >
        <BrandMark />
        <Interactive.Div
          name="Close product line"
          style={{
            marginTop: 12,
            fontSize: 40,
            fontWeight: 600,
            opacity: interpolate(frame, [24, 48], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
              easing: easeOut,
            }),
            fontFamily: fontSans,
          }}
        >
          全病程随访系统
        </Interactive.Div>
        <Interactive.Div
          name="Close slogan EN"
          style={{
            marginTop: 28,
            fontSize: 36,
            color: COLORS.ink,
            opacity: interpolate(frame, [48, 72], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
              easing: easeOut,
            }),
          }}
        >
          Modeling Disease. Simulating the Future.
        </Interactive.Div>
        <Interactive.Div
          name="Close slogan ZH"
          style={{
            fontSize: 32,
            color: COLORS.muted,
            opacity: interpolate(frame, [60, 84], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
              easing: easeOut,
            }),
          }}
        >
          从理解疾病，到推演未来。
        </Interactive.Div>
        <Interactive.Div
          name="Close disclaimer"
          style={{
            position: "absolute",
            bottom: 64,
            fontSize: 22,
            color: COLORS.soft,
            opacity: interpolate(frame, [80, 100], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            }),
          }}
        >
          研究演示数据 · 不构成诊疗建议
        </Interactive.Div>
      </AbsoluteFill>
    </SceneShell>
  );
};

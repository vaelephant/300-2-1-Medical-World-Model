import React from "react";
import {
  AbsoluteFill,
  Easing,
  Interactive,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { COLORS } from "../theme";
import { fontSans } from "../fonts";
import { easeOut } from "./easing";

type Props = {
  children: React.ReactNode;
  chip?: string;
};

export const SceneShell: React.FC<Props> = ({
  children,
  chip = "Research Demo",
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  const enter = interpolate(frame, [0, 14], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: easeOut,
  });
  const exit = interpolate(
    frame,
    [durationInFrames - 12, durationInFrames],
    [1, 0],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.in(Easing.quad),
    },
  );
  const opacity = Math.min(enter, exit);

  return (
    <AbsoluteFill
      style={{
        backgroundColor: COLORS.bg,
        color: COLORS.ink,
        fontFamily: fontSans,
        opacity,
      }}
    >
      <Interactive.Div
        name="Research chip"
        style={{
          position: "absolute",
          top: 48,
          right: 80,
          fontSize: 22,
          letterSpacing: "0.08em",
          textTransform: "uppercase",
          color: COLORS.soft,
          fontWeight: 500,
        }}
      >
        {chip}
      </Interactive.Div>
      {children}
    </AbsoluteFill>
  );
};

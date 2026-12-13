import React from "react";
import { Interactive, interpolate, useCurrentFrame } from "remotion";
import { COLORS } from "../theme";
import { fontSans } from "../fonts";
import { easeOut } from "./easing";

type Props = {
  compact?: boolean;
};

export const BrandMark: React.FC<Props> = ({ compact }) => {
  const frame = useCurrentFrame();
  const opacity = interpolate(frame, [0, 18], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: easeOut,
  });

  return (
    <Interactive.Div
      name="Brand mark"
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: compact ? 10 : 16,
        opacity,
      }}
    >
      <div
        style={{
          width: compact ? 18 : 22,
          height: compact ? 18 : 22,
          borderRadius: 999,
          backgroundColor: COLORS.accent,
        }}
      />
      <div
        style={{
          fontSize: compact ? 42 : 64,
          fontWeight: 700,
          letterSpacing: "0.04em",
          fontFamily: fontSans,
        }}
      >
        DR.SeeK
      </div>
      <div
        style={{
          fontSize: compact ? 24 : 28,
          color: COLORS.muted,
          letterSpacing: "0.12em",
          textTransform: "uppercase",
        }}
      >
        TSD · MWM 1.0
      </div>
    </Interactive.Div>
  );
};

import React from "react";
import { AbsoluteFill, Interactive, interpolate, useCurrentFrame } from "remotion";
import { SceneShell } from "../shared/SceneShell";
import { COLORS } from "../theme";
import { fontSans } from "../fonts";
import { easeOut } from "../shared/easing";

export const S02_WorldModelDef: React.FC = () => {
  const frame = useCurrentFrame();

  const leftOpacity = interpolate(frame, [8, 28], [0, 0.55], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: easeOut,
  });
  const rightOpacity = interpolate(frame, [18, 40], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: easeOut,
  });
  const defOpacity = interpolate(frame, [90, 120], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: easeOut,
  });
  const markerX = interpolate(frame, [50, 90], [28, 72], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: easeOut,
  });

  return (
    <SceneShell>
      <AbsoluteFill
        style={{
          padding: "120px 140px 100px",
          display: "flex",
          flexDirection: "column",
          gap: 48,
        }}
      >
        <Interactive.H1
          name="World model title"
          style={{
            fontSize: 64,
            fontWeight: 700,
            margin: 0,
            opacity: interpolate(frame, [0, 20], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
              easing: easeOut,
            }),
            fontFamily: fontSans,
          }}
        >
          医疗世界模型
        </Interactive.H1>
        <Interactive.P
          name="World model subtitle"
          style={{
            margin: 0,
            marginTop: -28,
            fontSize: 32,
            color: COLORS.muted,
            opacity: interpolate(frame, [10, 30], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
              easing: easeOut,
            }),
          }}
        >
          专病时序动力学 · 不是堆参数的通用大模型
        </Interactive.P>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: 36,
            marginTop: 12,
            position: "relative",
          }}
        >
          <Interactive.Div
            name="LLM column"
            style={{
              backgroundColor: COLORS.card,
              border: `1px solid ${COLORS.line}`,
              borderRadius: 18,
              padding: "40px 44px",
              opacity: leftOpacity,
              translate: `${interpolate(frame, [8, 28], [-24, 0], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
                easing: easeOut,
              })}px 0px`,
            }}
          >
            <div style={{ fontSize: 28, color: COLORS.soft, marginBottom: 18 }}>
              医疗 LLM
            </div>
            <div style={{ fontSize: 40, fontWeight: 600, marginBottom: 28 }}>
              语言 · Token
            </div>
            <div style={{ fontSize: 28, color: COLORS.muted, lineHeight: 1.6 }}>
              问答 / 病历文本
            </div>
          </Interactive.Div>

          <Interactive.Div
            name="MWM column"
            style={{
              backgroundColor: COLORS.card,
              border: `2px solid ${COLORS.accent}`,
              borderRadius: 18,
              padding: "40px 44px",
              opacity: rightOpacity,
              translate: `${interpolate(frame, [18, 40], [24, 0], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
                easing: easeOut,
              })}px 0px`,
            }}
          >
            <div style={{ fontSize: 28, color: COLORS.accent, marginBottom: 18 }}>
              医疗世界模型 MWM
            </div>
            <div style={{ fontSize: 40, fontWeight: 600, marginBottom: 28 }}>
              观测 · 时间 · 干预
            </div>
            <div style={{ fontSize: 28, color: COLORS.muted, lineHeight: 1.6 }}>
              状态 · 预测 · 区间
            </div>
          </Interactive.Div>

          <div
            style={{
              position: "absolute",
              left: `${markerX}%`,
              bottom: -28,
              width: 14,
              height: 14,
              marginLeft: -7,
              borderRadius: 999,
              backgroundColor: COLORS.accent,
            }}
          />
        </div>

        <Interactive.P
          name="Definition line"
          style={{
            marginTop: "auto",
            fontSize: 34,
            color: COLORS.ink,
            opacity: defOpacity,
            borderTop: `1px solid ${COLORS.line}`,
            paddingTop: 28,
          }}
        >
          学习历史观测、状态、时间与治疗之间的关系
        </Interactive.P>
      </AbsoluteFill>
    </SceneShell>
  );
};

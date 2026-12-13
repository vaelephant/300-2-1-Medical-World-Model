import React from "react";
import { AbsoluteFill, Interactive, interpolate, useCurrentFrame } from "remotion";
import { SceneShell } from "../shared/SceneShell";
import { COLORS } from "../theme";
import { fontMono, fontSans } from "../fonts";
import { easeOut } from "../shared/easing";

export const S06_Forecast: React.FC = () => {
  const frame = useCurrentFrame();
  const band95 = interpolate(frame, [30, 70], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: easeOut,
  });
  const band80 = interpolate(frame, [50, 90], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: easeOut,
  });
  const line = interpolate(frame, [70, 130], [800, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: easeOut,
  });
  const anchor = interpolate(frame, [150, 170, 190], [1, 1.18, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: easeOut,
  });

  return (
    <SceneShell>
      <AbsoluteFill
        style={{
          padding: "100px 120px",
          display: "grid",
          gridTemplateColumns: "1.5fr 0.9fr",
          gap: 36,
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <Interactive.H1
            name="Forecast title"
            style={{
              margin: 0,
              fontSize: 48,
              fontWeight: 700,
              opacity: interpolate(frame, [0, 18], [0, 1], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
                easing: easeOut,
              }),
              fontFamily: fontSans,
            }}
          >
            共形预测区间 · 沟通与排期
          </Interactive.H1>
          <Interactive.P
            name="Forecast disclaimer"
            style={{
              margin: 0,
              fontSize: 26,
              color: COLORS.muted,
              opacity: interpolate(frame, [8, 26], [0, 1], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              }),
            }}
          >
            不是确定性承诺
          </Interactive.P>

          <Interactive.Div
            name="Forecast chart"
            style={{
              flex: 1,
              backgroundColor: COLORS.card,
              border: `1px solid ${COLORS.line}`,
              borderRadius: 20,
              padding: 28,
              opacity: interpolate(frame, [12, 32], [0, 1], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              }),
            }}
          >
            <svg width="100%" height="100%" viewBox="0 0 1100 620">
              <path
                d="M 80 420 C 260 400, 420 360, 600 300 C 780 240, 920 210, 1020 190 L 1020 470 C 920 450, 780 430, 600 400 C 420 380, 260 400, 80 420 Z"
                fill={COLORS.bandSoft}
                opacity={band95}
              />
              <path
                d="M 80 400 C 260 380, 420 340, 600 290 C 780 250, 920 230, 1020 220 L 1020 400 C 920 390, 780 380, 600 360 C 420 350, 260 370, 80 400 Z"
                fill={COLORS.band}
                opacity={band80}
              />
              <path
                d="M 80 380 C 260 360, 420 320, 600 280 C 780 250, 920 240, 1020 235"
                fill="none"
                stroke={COLORS.accent}
                strokeWidth="4"
                strokeDasharray="800"
                strokeDashoffset={line}
              />
              <circle
                cx="600"
                cy="290"
                r={10 * anchor}
                fill={COLORS.accent}
                opacity={interpolate(frame, [140, 160], [0, 1], {
                  extrapolateLeft: "clamp",
                  extrapolateRight: "clamp",
                })}
              />
              <text
                x="620"
                y="270"
                fill={COLORS.accent}
                fontSize="26"
                fontFamily={fontMono}
                opacity={interpolate(frame, [150, 170], [0, 1], {
                  extrapolateLeft: "clamp",
                  extrapolateRight: "clamp",
                })}
              >
                30 天
              </text>
            </svg>
          </Interactive.Div>
        </div>

        <Interactive.Div
          name="Forecast side card"
          style={{
            alignSelf: "center",
            backgroundColor: COLORS.card,
            border: `1px solid ${COLORS.line}`,
            borderRadius: 20,
            padding: "48px 40px",
            opacity: interpolate(frame, [80, 110], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
              easing: easeOut,
            }),
            translate: `${interpolate(frame, [80, 110], [24, 0], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
              easing: easeOut,
            })}px 0px`,
          }}
        >
          <div style={{ fontSize: 26, color: COLORS.soft, marginBottom: 18 }}>风险分层</div>
          <div style={{ fontSize: 56, fontWeight: 700, color: COLORS.accent, marginBottom: 28 }}>
            中危
          </div>
          <div style={{ fontSize: 30, marginBottom: 14, fontFamily: fontMono }}>
            90 天 · 18%
          </div>
          <div style={{ fontSize: 30, color: COLORS.muted }}>建议复诊：30 天</div>
        </Interactive.Div>
      </AbsoluteFill>
    </SceneShell>
  );
};

import React from "react";
import { AbsoluteFill, Interactive, interpolate, useCurrentFrame } from "remotion";
import { SceneShell } from "../shared/SceneShell";
import { COLORS } from "../theme";
import { fontSans } from "../fonts";
import { easeOut } from "../shared/easing";

const BLOCKS = [
  { letter: "O", title: "认识现实", sub: "观测编码" },
  { letter: "D", title: "演化现实", sub: "动力学" },
  { letter: "P", title: "预测指标", sub: "区间" },
];

export const S03_ODP: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <SceneShell>
      <AbsoluteFill
        style={{
          padding: "120px 140px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          gap: 56,
        }}
      >
        <Interactive.H1
          name="ODP title"
          style={{
            margin: 0,
            fontSize: 52,
            fontWeight: 700,
            opacity: interpolate(frame, [0, 18], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
              easing: easeOut,
            }),
            fontFamily: fontSans,
          }}
        >
          O → D → P
        </Interactive.H1>
        <Interactive.P
          name="ODP subtitle"
          style={{
            margin: 0,
            marginTop: -28,
            fontSize: 30,
            color: COLORS.muted,
            opacity: interpolate(frame, [8, 26], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
              easing: easeOut,
            }),
          }}
        >
          从认识现实，到演化现实，再到预测临床指标
        </Interactive.P>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr auto 1fr auto 1fr",
            alignItems: "center",
            gap: 20,
          }}
        >
          {BLOCKS.map((block, i) => {
            const t = interpolate(frame, [20 + i * 24, 44 + i * 24], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
              easing: easeOut,
            });
            return (
              <React.Fragment key={block.letter}>
                <Interactive.Div
                  name={`ODP block ${block.letter}`}
                  style={{
                    backgroundColor: COLORS.card,
                    border: `1px solid ${COLORS.line}`,
                    borderRadius: 18,
                    padding: "44px 40px",
                    opacity: t,
                    translate: `0px ${interpolate(t, [0, 1], [28, 0])}px`,
                  }}
                >
                  <div
                    style={{
                      fontSize: 56,
                      fontWeight: 700,
                      color: COLORS.accent,
                      marginBottom: 16,
                    }}
                  >
                    {block.letter}
                  </div>
                  <div style={{ fontSize: 36, fontWeight: 600, marginBottom: 10 }}>
                    {block.title}
                  </div>
                  <div style={{ fontSize: 26, color: COLORS.muted }}>{block.sub}</div>
                </Interactive.Div>
                {i < BLOCKS.length - 1 ? (
                  <div
                    style={{
                      width: 48,
                      height: 3,
                      backgroundColor: COLORS.accent,
                      opacity: interpolate(
                        frame,
                        [40 + i * 24, 58 + i * 24],
                        [0, 1],
                        {
                          extrapolateLeft: "clamp",
                          extrapolateRight: "clamp",
                        },
                      ),
                      scale: `${interpolate(
                        frame,
                        [40 + i * 24, 58 + i * 24],
                        [0.2, 1],
                        {
                          extrapolateLeft: "clamp",
                          extrapolateRight: "clamp",
                          easing: easeOut,
                        },
                      )} 1`,
                    }}
                  />
                ) : null}
              </React.Fragment>
            );
          })}
        </div>

        <Interactive.P
          name="ODP footer"
          style={{
            margin: 0,
            marginTop: 12,
            fontSize: 26,
            letterSpacing: "0.06em",
            color: COLORS.soft,
            textTransform: "uppercase",
            opacity: interpolate(frame, [110, 140], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
              easing: easeOut,
            }),
          }}
        >
          Temporal Intelligence · Disease Dynamics · Digital Twin
        </Interactive.P>
      </AbsoluteFill>
    </SceneShell>
  );
};

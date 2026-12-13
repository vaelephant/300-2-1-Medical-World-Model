import React from "react";
import { AbsoluteFill, Interactive, interpolate, useCurrentFrame } from "remotion";
import { SceneShell } from "../shared/SceneShell";
import { COLORS } from "../theme";
import { fontSans } from "../fonts";
import { easeOut } from "../shared/easing";

const CARDS = [
  {
    id: "compare",
    title: "compare",
    desc: "A / B / C 轨迹对照",
    highlight: true,
  },
  {
    id: "workup",
    title: "workup",
    desc: "待查 · 暂缓推演",
    highlight: false,
  },
  {
    id: "stable",
    title: "stable",
    desc: "稳定 · 标准随访",
    highlight: false,
  },
];

export const S07_ScenarioGate: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <SceneShell>
      <AbsoluteFill
        style={{
          padding: "120px 140px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          gap: 48,
        }}
      >
        <Interactive.H1
          name="Scenario title"
          style={{
            margin: 0,
            fontSize: 52,
            fontWeight: 700,
            opacity: interpolate(frame, [0, 16], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
              easing: easeOut,
            }),
            fontFamily: fontSans,
          }}
        >
          推演留给决策节点
        </Interactive.H1>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr 1fr",
            gap: 28,
          }}
        >
          {CARDS.map((card, i) => {
            const t = interpolate(frame, [18 + i * 14, 40 + i * 14], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
              easing: easeOut,
            });
            return (
              <Interactive.Div
                key={card.id}
                name={`Scenario ${card.id}`}
                style={{
                  backgroundColor: COLORS.card,
                  border: card.highlight
                    ? `2px solid ${COLORS.accent}`
                    : `1px solid ${COLORS.line}`,
                  borderRadius: 18,
                  padding: "40px 36px",
                  opacity: t,
                  translate: `0px ${interpolate(t, [0, 1], [24, 0])}px`,
                  position: "relative",
                }}
              >
                {card.highlight ? (
                  <div
                    style={{
                      position: "absolute",
                      top: 24,
                      right: 24,
                      width: 12,
                      height: 12,
                      borderRadius: 999,
                      backgroundColor: COLORS.accent,
                      opacity: interpolate(frame, [60, 80], [0, 1], {
                        extrapolateLeft: "clamp",
                        extrapolateRight: "clamp",
                      }),
                    }}
                  />
                ) : null}
                <div
                  style={{
                    fontSize: 28,
                    color: card.highlight ? COLORS.accent : COLORS.soft,
                    marginBottom: 18,
                    letterSpacing: "0.04em",
                  }}
                >
                  {card.title}
                </div>
                <div style={{ fontSize: 36, fontWeight: 600 }}>{card.desc}</div>
              </Interactive.Div>
            );
          })}
        </div>

        <Interactive.P
          name="Scenario footnote"
          style={{
            margin: 0,
            fontSize: 28,
            color: COLORS.muted,
            opacity: interpolate(frame, [80, 110], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            }),
          }}
        >
          该对照时才对照 · 待查先定性 · 稳定则随访
        </Interactive.P>
      </AbsoluteFill>
    </SceneShell>
  );
};

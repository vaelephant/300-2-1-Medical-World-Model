import React from "react";
import { AbsoluteFill, Interactive, interpolate, useCurrentFrame } from "remotion";
import { SceneShell } from "../shared/SceneShell";
import { COLORS } from "../theme";
import { fontMono, fontSans } from "../fonts";
import { easeOut } from "../shared/easing";

const NODES = [
  { label: "初诊", x: 220 },
  { label: "TACE", x: 620 },
  { label: "随访抽血", x: 1020 },
  { label: "复诊", x: 1420 },
];

export const S01_ColdOpen: React.FC = () => {
  const frame = useCurrentFrame();

  const axis = interpolate(frame, [8, 50], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: easeOut,
  });

  const titleOpacity = interpolate(frame, [70, 100], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: easeOut,
  });

  const spark = interpolate(frame, [90, 140, 180], [0, 1, 0.35], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <SceneShell>
      <AbsoluteFill
        style={{
          justifyContent: "center",
          padding: "0 160px",
        }}
      >
        <Interactive.Div
          name="Cold open title"
          style={{
            fontSize: 56,
            fontWeight: 600,
            marginBottom: 96,
            opacity: titleOpacity,
            translate: `0px ${interpolate(frame, [70, 100], [18, 0], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
              easing: easeOut,
            })}px`,
            fontFamily: fontSans,
          }}
        >
          疾病，是一条随时间展开的轨迹
        </Interactive.Div>

        <div style={{ position: "relative", height: 220 }}>
          <div
            style={{
              position: "absolute",
              top: 110,
              left: 0,
              height: 3,
              width: `${axis * 100}%`,
              backgroundColor: COLORS.line,
              transformOrigin: "left center",
            }}
          />
          {NODES.map((node, i) => {
            const t = interpolate(frame, [28 + i * 18, 48 + i * 18], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
              easing: easeOut,
            });
            return (
              <Interactive.Div
                key={node.label}
                name={`Timeline node ${node.label}`}
                style={{
                  position: "absolute",
                  left: node.x,
                  top: 78,
                  opacity: t,
                  scale: interpolate(t, [0, 1], [0.7, 1]),
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: 14,
                }}
              >
                <div
                  style={{
                    width: 22,
                    height: 22,
                    borderRadius: 999,
                    backgroundColor: i === 2 ? COLORS.accent : COLORS.ink,
                    boxShadow:
                      i === 2
                        ? `0 0 0 ${6 + spark * 8}px ${COLORS.accentSoft}`
                        : "none",
                  }}
                />
                <div
                  style={{
                    fontSize: 28,
                    color: COLORS.muted,
                    fontFamily: fontSans,
                  }}
                >
                  {node.label}
                </div>
              </Interactive.Div>
            );
          })}

          <svg
            width={1600}
            height={120}
            style={{
              position: "absolute",
              left: 180,
              top: 0,
              opacity: interpolate(frame, [100, 130], [0, 1], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              }),
            }}
          >
            <path
              d={`M 40 90 C 220 90, 320 ${90 - spark * 48}, 520 70 C 720 48, 860 95, 1100 82`}
              fill="none"
              stroke={COLORS.accent}
              strokeWidth={3}
              strokeDasharray="1400"
              strokeDashoffset={interpolate(frame, [100, 180], [1400, 0], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
                easing: easeOut,
              })}
            />
            <text
              x={500}
              y={36}
              fill={COLORS.accent}
              fontSize={22}
              fontFamily={fontMono}
              opacity={spark}
            >
              AFP ↑
            </text>
          </svg>
        </div>
      </AbsoluteFill>
    </SceneShell>
  );
};

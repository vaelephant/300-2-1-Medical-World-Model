import React from "react";
import { AbsoluteFill, Interactive, interpolate, useCurrentFrame } from "remotion";
import { SceneShell } from "../shared/SceneShell";
import { COLORS } from "../theme";
import { fontMono, fontSans } from "../fonts";
import { easeOut } from "../shared/easing";

export const S05_Assimilation: React.FC = () => {
  const frame = useCurrentFrame();

  const priorDash = interpolate(frame, [20, 90], [900, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: easeOut,
  });
  const obsOpacity = interpolate(frame, [95, 115], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: easeOut,
  });
  const postDash = interpolate(frame, [120, 190], [900, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: easeOut,
  });
  const bandOpacity = interpolate(frame, [140, 180], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const marker = interpolate(frame, [200, 240, 280, 320], [0, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const showPivka = marker > 0.5;
  const label = showPivka ? "PIVKA-II" : "AFP";

  return (
    <SceneShell>
      <AbsoluteFill
        style={{
          padding: "100px 140px",
          display: "flex",
          flexDirection: "column",
          gap: 24,
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-end",
          }}
        >
          <div>
            <Interactive.H1
              name="Assimilation title"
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
              先验预测 × 新观测 → 数字孪生更新
            </Interactive.H1>
            <Interactive.P
              name="Assimilation disclaimer"
              style={{
                margin: "12px 0 0",
                fontSize: 26,
                color: COLORS.muted,
                opacity: interpolate(frame, [10, 28], [0, 1], {
                  extrapolateLeft: "clamp",
                  extrapolateRight: "clamp",
                }),
              }}
            >
              辅助参考 · 非确定性结果
            </Interactive.P>
          </div>

          <Interactive.Div
            name="Marker toggle"
            style={{
              display: "flex",
              gap: 8,
              padding: 6,
              borderRadius: 999,
              backgroundColor: COLORS.card,
              border: `1px solid ${COLORS.line}`,
              opacity: interpolate(frame, [180, 210], [0, 1], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              }),
            }}
          >
            {["AFP", "PIVKA-II"].map((m) => (
              <div
                key={m}
                style={{
                  padding: "10px 22px",
                  borderRadius: 999,
                  fontSize: 22,
                  fontWeight: 600,
                  backgroundColor: label === m ? COLORS.accent : "transparent",
                  color: label === m ? "#fff" : COLORS.muted,
                }}
              >
                {m}
              </div>
            ))}
          </Interactive.Div>
        </div>

        <Interactive.Div
          name="Assimilation chart"
          style={{
            flex: 1,
            backgroundColor: COLORS.card,
            border: `1px solid ${COLORS.line}`,
            borderRadius: 20,
            padding: "36px 48px",
            opacity: interpolate(frame, [8, 28], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            }),
          }}
        >
          <svg width="100%" height="100%" viewBox="0 0 1600 620" preserveAspectRatio="xMidYMid meet">
            <line x1="80" y1="540" x2="1520" y2="540" stroke={COLORS.line} strokeWidth="2" />
            <line x1="80" y1="60" x2="80" y2="540" stroke={COLORS.line} strokeWidth="2" />

            <path
              d="M 120 420 C 280 400, 420 360, 560 300 C 700 240, 820 210, 980 190"
              fill="none"
              stroke={COLORS.prior}
              strokeWidth="3"
              strokeDasharray="10 10"
              strokeDashoffset={priorDash}
              opacity={0.9}
            />

            <ellipse
              cx="980"
              cy="250"
              rx="220"
              ry="90"
              fill={COLORS.band}
              opacity={bandOpacity * 0.85}
            />
            <ellipse
              cx="980"
              cy="250"
              rx="220"
              ry="140"
              fill={COLORS.bandSoft}
              opacity={bandOpacity * 0.7}
            />

            <path
              d="M 120 420 C 280 400, 420 360, 560 300 C 700 250, 820 230, 980 250 C 1120 270, 1280 260, 1460 240"
              fill="none"
              stroke={COLORS.accent}
              strokeWidth="4"
              strokeDasharray="900"
              strokeDashoffset={postDash}
            />

            <circle
              cx="980"
              cy="250"
              r={interpolate(obsOpacity, [0, 1], [0, 12])}
              fill={COLORS.ink}
              opacity={obsOpacity}
            />
            <text
              x="1000"
              y="236"
              fill={COLORS.ink}
              fontSize="24"
              fontFamily={fontMono}
              opacity={obsOpacity}
            >
              新观测
            </text>

            <text x="120" y="40" fill={COLORS.muted} fontSize="24" fontFamily={fontSans}>
              {label}（示意）
            </text>
            <text x="1340" y="580" fill={COLORS.soft} fontSize="22" fontFamily={fontSans}>
              时间 →
            </text>
          </svg>
        </Interactive.Div>
      </AbsoluteFill>
    </SceneShell>
  );
};

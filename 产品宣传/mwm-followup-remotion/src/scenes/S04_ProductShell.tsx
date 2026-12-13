import React from "react";
import { AbsoluteFill, Interactive, interpolate, useCurrentFrame } from "remotion";
import { SceneShell } from "../shared/SceneShell";
import { COLORS } from "../theme";
import { fontSans } from "../fonts";
import { easeOut } from "../shared/easing";

const TABS = ["随访", "预测", "方案对照", "病历"];
const LOOP = ["对照预测", "导入检验", "必要时推演"];

export const S04_ProductShell: React.FC = () => {
  const frame = useCurrentFrame();
  const shellScale = interpolate(frame, [0, 30], [1.04, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: easeOut,
  });
  const shellOpacity = interpolate(frame, [0, 24], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: easeOut,
  });

  return (
    <SceneShell>
      <AbsoluteFill
        style={{
          padding: "100px 120px 80px",
          display: "flex",
          flexDirection: "column",
          gap: 28,
        }}
      >
        <Interactive.H1
          name="Product shell title"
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
          产品形态：全病程随访工作台
        </Interactive.H1>
        <Interactive.P
          name="Product shell path"
          style={{
            margin: 0,
            marginTop: -8,
            fontSize: 28,
            color: COLORS.muted,
            opacity: interpolate(frame, [8, 26], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
              easing: easeOut,
            }),
          }}
        >
          随访 → 预测 → 方案对照 → 病历
        </Interactive.P>

        <Interactive.Div
          name="CIS mock"
          style={{
            flex: 1,
            marginTop: 8,
            backgroundColor: COLORS.card,
            border: `1px solid ${COLORS.line}`,
            borderRadius: 20,
            overflow: "hidden",
            opacity: shellOpacity,
            scale: shellScale,
            display: "grid",
            gridTemplateColumns: "280px 1fr",
            minHeight: 620,
          }}
        >
          <div
            style={{
              borderRight: `1px solid ${COLORS.line}`,
              padding: "28px 22px",
              backgroundColor: "#FAFAFB",
            }}
          >
            <div
              style={{
                fontSize: 22,
                color: COLORS.soft,
                marginBottom: 20,
                letterSpacing: "0.06em",
              }}
            >
              随访名单
            </div>
            {["张建国", "李敏", "王芳"].map((name, i) => {
              const selected = i === 0;
              const t = interpolate(frame, [30 + i * 10, 48 + i * 10], [0, 1], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
                easing: easeOut,
              });
              return (
                <div
                  key={name}
                  style={{
                    opacity: t,
                    padding: "16px 14px",
                    borderRadius: 12,
                    marginBottom: 10,
                    backgroundColor: selected ? COLORS.accentSoft : "transparent",
                    border: selected
                      ? `1px solid ${COLORS.accent}`
                      : `1px solid transparent`,
                    fontSize: 26,
                    fontWeight: selected ? 600 : 400,
                    color: selected ? COLORS.accent : COLORS.ink,
                  }}
                >
                  {name}
                </div>
              );
            })}
          </div>

          <div style={{ padding: "28px 36px", display: "flex", flexDirection: "column" }}>
            <div style={{ display: "flex", gap: 28, marginBottom: 28 }}>
              {TABS.map((tab, i) => {
                const active = i === 0;
                const t = interpolate(frame, [40 + i * 8, 56 + i * 8], [0, 1], {
                  extrapolateLeft: "clamp",
                  extrapolateRight: "clamp",
                  easing: easeOut,
                });
                return (
                  <div
                    key={tab}
                    style={{
                      opacity: t,
                      fontSize: 28,
                      fontWeight: active ? 700 : 500,
                      color: active ? COLORS.ink : COLORS.muted,
                      borderBottom: active
                        ? `3px solid ${COLORS.accent}`
                        : "3px solid transparent",
                      paddingBottom: 10,
                    }}
                  >
                    {tab}
                  </div>
                );
              })}
            </div>

            <div
              style={{
                display: "flex",
                gap: 16,
                marginBottom: 28,
              }}
            >
              {LOOP.map((step, i) => {
                const t = interpolate(frame, [70 + i * 16, 90 + i * 16], [0, 1], {
                  extrapolateLeft: "clamp",
                  extrapolateRight: "clamp",
                  easing: easeOut,
                });
                return (
                  <div
                    key={step}
                    style={{
                      opacity: t,
                      flex: 1,
                      borderRadius: 14,
                      border: `1px solid ${COLORS.line}`,
                      padding: "18px 20px",
                      display: "flex",
                      alignItems: "center",
                      gap: 14,
                      backgroundColor: i === 0 ? COLORS.accentSoft : COLORS.bg,
                    }}
                  >
                    <div
                      style={{
                        width: 28,
                        height: 28,
                        borderRadius: 999,
                        backgroundColor: i <= 1 ? COLORS.accent : COLORS.line,
                        color: "#fff",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontSize: 16,
                        fontWeight: 700,
                      }}
                    >
                      {i + 1}
                    </div>
                    <div style={{ fontSize: 24 }}>{step}</div>
                  </div>
                );
              })}
            </div>

            <div
              style={{
                flex: 1,
                borderRadius: 16,
                backgroundColor: COLORS.bg,
                border: `1px dashed ${COLORS.line}`,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: COLORS.muted,
                fontSize: 28,
                opacity: interpolate(frame, [110, 140], [0, 1], {
                  extrapolateLeft: "clamp",
                  extrapolateRight: "clamp",
                }),
              }}
            >
              同化曲线 · 数字孪生更新区
            </div>
          </div>
        </Interactive.Div>
      </AbsoluteFill>
    </SceneShell>
  );
};

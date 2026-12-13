export const COLORS = {
  bg: "#F5F5F7",
  ink: "#171717",
  muted: "#6B7280",
  soft: "#9CA3AF",
  line: "#E5E5EA",
  card: "#FFFFFF",
  accent: "#D92D35",
  accentSoft: "rgba(217, 45, 53, 0.12)",
  prior: "#94A3B8",
  band: "rgba(217, 45, 53, 0.14)",
  bandSoft: "rgba(217, 45, 53, 0.07)",
} as const;

export const FPS = 30;
export const WIDTH = 1920;
export const HEIGHT = 1080;

/** Script timings (frames @ 30fps) — used as minimum scene length */
export const SCENE_MIN_FRAMES = {
  s1: 8 * FPS,
  s2: 12 * FPS,
  s3: 10 * FPS,
  s4: 12 * FPS,
  s5: 12 * FPS,
  s6: 10 * FPS,
  s7: 6 * FPS,
  s8: 5 * FPS,
} as const;

export const TRANSITION_FRAMES = 12;
export const AUDIO_PAD_FRAMES = 12;
export const END_HOLD_FRAMES = 15;

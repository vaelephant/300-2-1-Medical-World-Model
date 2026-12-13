type Props = {
  variant?: "light" | "dark";
};

/** Abstract disease-state trajectories for cover / closing slides. */
export function TrajectoryArt({ variant = "light" }: Props) {
  const stroke = variant === "light" ? "#D92D35" : "#FF6B73";
  const muted = variant === "light" ? "#C4C4C4" : "rgba(255,255,255,0.28)";
  const soft = variant === "light" ? "#E8E8EA" : "rgba(255,255,255,0.12)";

  return (
    <svg viewBox="0 0 780 720" width="100%" height="100%" aria-hidden>
      <defs>
        <linearGradient id="fade" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor={stroke} stopOpacity="0.05" />
          <stop offset="55%" stopColor={stroke} stopOpacity="0.85" />
          <stop offset="100%" stopColor={stroke} stopOpacity="0.15" />
        </linearGradient>
      </defs>

      {Array.from({ length: 12 }).map((_, i) => (
        <circle key={i} cx={80 + i * 52} cy={90 + (i % 3) * 18} r={2.2} fill={soft} />
      ))}

      <path d="M40 420 C 140 390, 180 500, 280 460 S 420 300, 520 340 S 650 520, 760 470" fill="none" stroke={muted} strokeWidth="1.5" />
      <path d="M40 500 C 160 470, 210 560, 310 520 S 450 380, 560 420 S 680 560, 760 510" fill="none" stroke={muted} strokeWidth="1.5" />
      <path d="M40 340 C 150 300, 200 420, 300 380 S 430 220, 540 260 S 670 420, 760 360" fill="none" stroke="url(#fade)" strokeWidth="3.2" />

      {/* future fan */}
      <path d="M520 340 C 590 320, 650 280, 740 250" fill="none" stroke={stroke} strokeWidth="1.4" strokeDasharray="5 6" opacity="0.55" />
      <path d="M520 340 C 600 360, 660 390, 740 430" fill="none" stroke={stroke} strokeWidth="1.4" strokeDasharray="5 6" opacity="0.4" />
      <path d="M520 340 C 610 340, 670 340, 740 340" fill="none" stroke={stroke} strokeWidth="2" strokeDasharray="5 6" opacity="0.75" />

      {/* latent particles */}
      {Array.from({ length: 48 }).map((_, i) => {
        const col = i % 8;
        const row = Math.floor(i / 8);
        return (
          <rect
            key={`m-${i}`}
            x={560 + col * 18}
            y={560 + row * 14}
            width="10"
            height="8"
            rx="1.5"
            fill={row < 3 ? stroke : muted}
            opacity={0.18 + (col / 8) * 0.45}
          />
        );
      })}
    </svg>
  );
}

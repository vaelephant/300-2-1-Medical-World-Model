const EVENTS = [
  { t: 8, label: "初诊", kind: "obs" as const },
  { t: 22, label: "检查", kind: "obs" as const },
  { t: 38, label: "治疗", kind: "tx" as const },
  { t: 55, label: "复查", kind: "obs" as const },
  { t: 72, label: "随访", kind: "obs" as const },
];

export function PatientTimeline() {
  return (
    <svg viewBox="0 0 1400 520" width="100%" height="100%" aria-hidden>
      {/* AFP / tumor schematic curves */}
      <text x="24" y="48" fill="#737373" fontSize="16">
        AFP
      </text>
      <path
        d="M80 120 C 220 90, 320 160, 420 130 S 620 40, 780 70 S 980 150, 1100 110"
        fill="none"
        stroke="#64748B"
        strokeWidth="2.5"
      />
      <text x="24" y="180" fill="#737373" fontSize="16">
        Tumor Size
      </text>
      <path
        d="M80 220 C 240 240, 340 190, 460 200 S 680 250, 820 210 S 1000 160, 1100 175"
        fill="none"
        stroke="#527D83"
        strokeWidth="2.5"
      />

      {/* now marker */}
      <line x1="1100" y1="40" x2="1100" y2="460" stroke="#D92D35" strokeWidth="2" strokeDasharray="5 6" />
      <text x="1112" y="56" fill="#D92D35" fontSize="16" fontWeight="600">
        Now
      </text>

      {/* future fans */}
      <path d="M1100 110 C 1180 90, 1260 70, 1360 50" fill="none" stroke="#D92D35" strokeWidth="1.8" strokeDasharray="5 5" opacity="0.75" />
      <path d="M1100 110 C 1180 110, 1260 120, 1360 130" fill="none" stroke="#D92D35" strokeWidth="1.8" strokeDasharray="5 5" opacity="0.55" />
      <path d="M1100 110 C 1180 140, 1260 180, 1360 220" fill="none" stroke="#D92D35" strokeWidth="1.8" strokeDasharray="5 5" opacity="0.4" />

      {/* axis */}
      <line x1="80" y1="340" x2="1360" y2="340" stroke="#E5E5E5" strokeWidth="2" />

      {EVENTS.map((e) => {
        const x = 80 + (e.t / 100) * 1020;
        return (
          <g key={e.label}>
            <circle cx={x} cy={340} r={8} fill={e.kind === "tx" ? "#D92D35" : "#171717"} />
            <text x={x} y={372} textAnchor="middle" fill="#171717" fontSize="18" fontWeight="600">
              {e.label}
            </text>
            {e.kind === "tx" && (
              <rect x={x - 18} y={390} width="36" height="10" rx="3" fill="#D92D35" opacity="0.25" />
            )}
          </g>
        );
      })}

      {/* irregular gaps */}
      <text x="200" y="430" fill="#737373" fontSize="14">
        不规则观测间隔
      </text>
      <text x="520" y="430" fill="#737373" fontSize="14">
        治疗事件
      </text>
      <text x="1180" y="430" fill="#D92D35" fontSize="14">
        多条可能未来
      </text>
    </svg>
  );
}

"use client";

interface PetalSpec {
  id: number;
  leftPercent: number;
  size: number;
  durationSec: number;
  delaySec: number;
  swayDurationSec: number;
  color: string;
  opacity: number;
  rotateStart: number;
}

const PETALS: PetalSpec[] = [
  { id: 1, leftPercent: 6, size: 13, durationSec: 15, delaySec: -2, swayDurationSec: 4.2, color: "#fbcfe8", opacity: 0.72, rotateStart: 12 },
  { id: 2, leftPercent: 14, size: 10, durationSec: 19, delaySec: -9, swayDurationSec: 5.1, color: "#f9a8d4", opacity: 0.62, rotateStart: 48 },
  { id: 3, leftPercent: 22, size: 14, durationSec: 16.5, delaySec: -5, swayDurationSec: 4.6, color: "#fecdd3", opacity: 0.68, rotateStart: -24 },
  { id: 4, leftPercent: 31, size: 11, durationSec: 21, delaySec: -12, swayDurationSec: 5.6, color: "#fbcfe8", opacity: 0.58, rotateStart: 75 },
  { id: 5, leftPercent: 39, size: 12, durationSec: 14.5, delaySec: -4, swayDurationSec: 3.9, color: "#f9a8d4", opacity: 0.74, rotateStart: -40 },
  { id: 6, leftPercent: 48, size: 9, durationSec: 22, delaySec: -15, swayDurationSec: 5.4, color: "#fecdd3", opacity: 0.52, rotateStart: 30 },
  { id: 7, leftPercent: 56, size: 14, durationSec: 17, delaySec: -7, swayDurationSec: 4.4, color: "#fbcfe8", opacity: 0.7, rotateStart: -15 },
  { id: 8, leftPercent: 64, size: 11, durationSec: 18.5, delaySec: -11, swayDurationSec: 4.9, color: "#f9a8d4", opacity: 0.64, rotateStart: 60 },
  { id: 9, leftPercent: 72, size: 13, durationSec: 15.5, delaySec: -3, swayDurationSec: 4.1, color: "#fecdd3", opacity: 0.72, rotateStart: -52 },
  { id: 10, leftPercent: 80, size: 10, durationSec: 20, delaySec: -14, swayDurationSec: 5.2, color: "#fbcfe8", opacity: 0.6, rotateStart: 22 },
  { id: 11, leftPercent: 87, size: 14, durationSec: 16, delaySec: -6, swayDurationSec: 4.5, color: "#f9a8d4", opacity: 0.68, rotateStart: 95 },
  { id: 12, leftPercent: 93, size: 11, durationSec: 19.5, delaySec: -10, swayDurationSec: 5.0, color: "#fecdd3", opacity: 0.62, rotateStart: -30 },
  { id: 13, leftPercent: 27, size: 12, durationSec: 23, delaySec: -17, swayDurationSec: 5.8, color: "#f9a8d4", opacity: 0.55, rotateStart: 15 },
  { id: 14, leftPercent: 52, size: 10, durationSec: 17.5, delaySec: -1, swayDurationSec: 4.3, color: "#fbcfe8", opacity: 0.66, rotateStart: -65 },
  { id: 15, leftPercent: 76, size: 12, durationSec: 20.5, delaySec: -8, swayDurationSec: 4.8, color: "#fecdd3", opacity: 0.62, rotateStart: 40 },
  { id: 16, leftPercent: 96, size: 9, durationSec: 18, delaySec: -13, swayDurationSec: 4.7, color: "#fbcfe8", opacity: 0.56, rotateStart: -18 },
];

export function CherryBlossomLayer({ enabled = true }: { enabled?: boolean }) {
  if (!enabled) return null;

  return (
    <div
      className="cherry-blossom-layer pointer-events-none fixed inset-0 z-30 overflow-hidden"
      aria-hidden="true"
    >
      {PETALS.map((petal) => (
        <div
          key={petal.id}
          className="sakura-fall-wrap absolute -top-8"
          style={{
            left: `${petal.leftPercent}%`,
            animationDuration: `${petal.durationSec}s`,
            animationDelay: `${petal.delaySec}s`,
          }}
        >
          <svg
            width={petal.size}
            height={petal.size}
            viewBox="0 0 24 24"
            className="sakura-sway-petal"
            style={{
              opacity: petal.opacity,
              animationDuration: `${petal.swayDurationSec}s`,
              transform: `rotate(${petal.rotateStart}deg)`,
              filter: "drop-shadow(0 2px 5px rgba(244, 114, 182, 0.28))",
            }}
          >
            <path
              d="M12 2 C15.5 4.5 19.5 8.5 18.5 14 C17.8 17.8 14.8 20.5 12 21.5 C9.2 20.5 6.2 17.8 5.5 14 C4.5 8.5 8.5 4.5 12 2 Z"
              fill={petal.color}
            />
            <path
              d="M12 2.5 C12.6 8 12.4 14 12 20.5"
              stroke="rgba(255,255,255,0.45)"
              strokeWidth="1"
              fill="none"
            />
          </svg>
        </div>
      ))}
    </div>
  );
}

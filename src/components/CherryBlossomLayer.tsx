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
  { id: 1, leftPercent: 12, size: 11, durationSec: 19, delaySec: -3, swayDurationSec: 5.0, color: "#fbcfe8", opacity: 0.44, rotateStart: 14 },
  { id: 2, leftPercent: 28, size: 9, durationSec: 23, delaySec: -11, swayDurationSec: 5.8, color: "#f9a8d4", opacity: 0.36, rotateStart: 52 },
  { id: 3, leftPercent: 44, size: 12, durationSec: 18, delaySec: -7, swayDurationSec: 4.8, color: "#fecdd3", opacity: 0.42, rotateStart: -22 },
  { id: 4, leftPercent: 61, size: 10, durationSec: 22, delaySec: -14, swayDurationSec: 5.4, color: "#fbcfe8", opacity: 0.38, rotateStart: 68 },
  { id: 5, leftPercent: 77, size: 11, durationSec: 17.5, delaySec: -5, swayDurationSec: 4.6, color: "#f9a8d4", opacity: 0.44, rotateStart: -36 },
  { id: 6, leftPercent: 89, size: 9, durationSec: 24, delaySec: -16, swayDurationSec: 5.6, color: "#fecdd3", opacity: 0.34, rotateStart: 28 },
  { id: 7, leftPercent: 95, size: 10, durationSec: 20, delaySec: -9, swayDurationSec: 4.9, color: "#fbcfe8", opacity: 0.4, rotateStart: -15 },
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
            }}
          >
            <path
              d="M12 2 C15.5 4.5 19.5 8.5 18.5 14 C17.8 17.8 14.8 20.5 12 21.5 C9.2 20.5 6.2 17.8 5.5 14 C4.5 8.5 8.5 4.5 12 2 Z"
              fill={petal.color}
            />
          </svg>
        </div>
      ))}
    </div>
  );
}

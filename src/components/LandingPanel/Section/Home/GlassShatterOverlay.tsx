"use client";

export interface GlassShatterOverlayProps {
  crackRef: React.RefObject<HTMLDivElement | null>;
  flashRef: React.RefObject<HTMLDivElement | null>;
}

const RADIAL_CRACKS = [
  "M500 500 L488 380 L470 230 L450 40",
  "M500 500 L525 360 L565 215 L605 20",
  "M500 500 L605 420 L740 325 L940 190",
  "M500 500 L645 488 L810 470 L990 450",
  "M500 500 L620 580 L765 695 L955 860",
  "M500 500 L550 640 L600 800 L660 990",
  "M500 500 L472 645 L445 815 L410 995",
  "M500 500 L385 605 L255 735 L80 915",
  "M500 500 L345 520 L185 550 L10 585",
  "M500 500 L360 445 L210 375 L35 280",
  "M500 500 L415 385 L315 245 L205 60",
  "M500 500 L585 380 L690 250 L820 75",
];

const SECONDARY_SPLINTERS = [
  "M470 230 L525 360",
  "M565 215 L605 420",
  "M605 420 L645 488",
  "M645 488 L620 580",
  "M620 580 L550 640",
  "M550 640 L472 645",
  "M472 645 L385 605",
  "M385 605 L345 520",
  "M345 520 L360 445",
  "M360 445 L415 385",
  "M415 385 L488 380",
  "M488 380 L525 360",
  "M740 325 L810 470",
  "M765 695 L600 800",
  "M255 735 L185 550",
  "M210 375 L315 245",
];

const SHARD_HIGHLIGHTS = [
  "M500 500 L525 360 L605 420 Z",
  "M500 500 L645 488 L620 580 Z",
  "M500 500 L472 645 L385 605 Z",
  "M500 500 L360 445 L415 385 Z",
];

export default function GlassShatterOverlay({
  crackRef,
  flashRef,
}: GlassShatterOverlayProps) {
  return (
    <>
      {/* Momentary White/Lime Kinetic Impact Flash */}
      <div
        ref={flashRef}
        aria-hidden="true"
        style={{ opacity: 0 }}
        className="pointer-events-none absolute inset-0 z-30 bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.85)_0%,rgba(217,249,157,0.35)_38%,transparent_72%)]"
      />

      {/* Radial Shattered Glass Fracture Web */}
      <div
        ref={crackRef}
        aria-hidden="true"
        style={{ opacity: 0 }}
        className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center overflow-hidden"
      >
        <svg
          viewBox="0 0 1000 1000"
          preserveAspectRatio="xMidYMid slice"
          className="h-full w-full"
        >
          <defs>
            <radialGradient id="impact-core" cx="50%" cy="50%" r="48%">
              <stop offset="0%" stopColor="rgba(255,255,255,0.72)" />
              <stop offset="16%" stopColor="rgba(255,255,255,0.28)" />
              <stop offset="48%" stopColor="rgba(255,255,255,0.06)" />
              <stop offset="100%" stopColor="rgba(255,255,255,0)" />
            </radialGradient>
          </defs>

          <circle cx="500" cy="500" r="420" fill="url(#impact-core)" />

          {SHARD_HIGHLIGHTS.map((d, idx) => (
            <path
              key={`shard-${idx}`}
              d={d}
              fill="rgba(255,255,255,0.07)"
              stroke="rgba(255,255,255,0.35)"
              strokeWidth="1"
            />
          ))}

          {RADIAL_CRACKS.map((d, idx) => (
            <path
              key={`crack-${idx}`}
              d={d}
              fill="none"
              stroke="rgba(255,255,255,0.82)"
              strokeWidth={idx % 3 === 0 ? "2.4" : "1.5"}
              strokeLinecap="round"
            />
          ))}

          {SECONDARY_SPLINTERS.map((d, idx) => (
            <path
              key={`splinter-${idx}`}
              d={d}
              fill="none"
              stroke="rgba(226,248,234,0.58)"
              strokeWidth="1.2"
            />
          ))}

          <circle
            cx="500"
            cy="500"
            r="34"
            fill="rgba(255,255,255,0.18)"
            stroke="rgba(255,255,255,0.85)"
            strokeWidth="2"
          />
          <circle
            cx="500"
            cy="500"
            r="84"
            fill="none"
            stroke="rgba(255,255,255,0.45)"
            strokeWidth="1.2"
            strokeDasharray="16 10 28 8"
          />
        </svg>
      </div>
    </>
  );
}

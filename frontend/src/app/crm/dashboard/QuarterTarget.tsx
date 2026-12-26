"use client";

import { useCrmData } from "@/app/crm/layout/CrmDataProvider";
import { QUARTER_TARGET } from "@/content/crm/Dashboard/dashboard";

export default function QuarterTarget() {
  const { darkMode } = useCrmData();

  return (
    <section className="flex flex-col justify-between rounded-2xl border border-border bg-card p-5 xl:col-span-4">
      <div className="flex items-baseline gap-2">
        <h2 className="text-sm font-semibold text-heading">{QUARTER_TARGET.title}</h2>
        <span className="text-xs text-secondary-text">{QUARTER_TARGET.period}</span>
      </div>

      <div className="relative mx-auto my-3 flex h-44 w-56 items-center justify-center">
        <RadialSegmentGauge percent={QUARTER_TARGET.percent} />
        <div className="mt-2 text-center">
          <p className="text-3xl font-bold tracking-tight text-heading">
            {QUARTER_TARGET.percent}%
          </p>
          <p className="text-xs text-secondary-text">{QUARTER_TARGET.targetLabel}</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-xl border border-border bg-background p-3">
          <p className="text-xs text-secondary-text">{QUARTER_TARGET.bookedLabel}</p>
          <p className="mt-1 text-lg font-bold text-heading">{QUARTER_TARGET.bookedValue}</p>
          <span
            className={`mt-1.5 inline-flex rounded-full px-2 py-0.5 text-[10px] font-semibold ${
              darkMode ? "bg-dark-forest text-mint" : "bg-soft-mint text-deep-emerald"
            }`}
          >
            ↗ {QUARTER_TARGET.bookedDelta}
          </span>
        </div>
        <div className="rounded-xl border border-border bg-background p-3">
          <p className="text-xs text-secondary-text">{QUARTER_TARGET.remainingLabel}</p>
          <p className="mt-1 text-lg font-bold text-heading">{QUARTER_TARGET.remainingValue}</p>
          <p className="mt-1.5 text-[11px] text-secondary-text">{QUARTER_TARGET.remainingSub}</p>
        </div>
      </div>
    </section>
  );
}

function RadialSegmentGauge({ percent }: { percent: number }) {
  const totalSegments = 20;
  const activeCount = Math.round((percent / 100) * totalSegments);
  const startAngle = -210;
  const sweepAngle = 240;

  return (
    <svg viewBox="0 0 200 160" aria-hidden="true" className="absolute inset-0 size-full">
      {Array.from({ length: totalSegments }).map((_, idx) => {
        const angleDeg = startAngle + (idx / (totalSegments - 1)) * sweepAngle;
        const angleRad = (angleDeg * Math.PI) / 180;
        const r = 74;
        const cx = 100 + Math.cos(angleRad) * r;
        const cy = 96 + Math.sin(angleRad) * r;
        const isLit = idx < activeCount;
        return (
          <rect
            key={idx}
            x={cx - 4}
            y={cy - 11}
            width={8}
            height={22}
            rx={4}
            fill={isLit ? "var(--color-mint)" : "var(--border)"}
            fillOpacity={isLit ? 0.55 + (idx / activeCount) * 0.45 : 1}
            transform={`rotate(${angleDeg + 90} ${cx} ${cy})`}
          />
        );
      })}
    </svg>
  );
}

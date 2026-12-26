"use client";

import { useCrmData } from "@/app/crm/layout/CrmDataProvider";
import { KPI_METRICS } from "@/content/crm/Dashboard/dashboard";

export default function KpiCards() {
  const { darkMode } = useCrmData();

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {KPI_METRICS.map((kpi) => (
        <article key={kpi.id} className="rounded-2xl border border-border bg-card p-4">
          <div className="flex items-center justify-between gap-2">
            <span
              className={`grid size-8 place-items-center rounded-lg border ${
                kpi.tone === "emerald"
                  ? darkMode
                    ? "border-mint/25 bg-dark-forest text-mint"
                    : "border-emerald/25 bg-soft-mint text-deep-emerald"
                  : "border-border bg-background text-secondary-text"
              }`}
            >
              <KpiIcon id={kpi.id} />
            </span>
            <span
              className={`inline-flex rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                kpi.tone === "emerald"
                  ? darkMode
                    ? "bg-dark-forest text-mint"
                    : "bg-soft-mint text-deep-emerald"
                  : "bg-background text-secondary-text"
              }`}
            >
              ↗ {kpi.delta}
            </span>
          </div>

          <p className="mt-4 text-2xl font-bold tracking-tight text-heading">{kpi.value}</p>
          <p className="mt-0.5 text-xs font-medium text-heading">{kpi.label}</p>
          <p className="text-[11px] text-secondary-text">{kpi.subtitle}</p>

          <Sparkline values={kpi.sparkline} tone={kpi.tone} />
        </article>
      ))}
    </div>
  );
}

function Sparkline({ values, tone }: { values: number[]; tone: "emerald" | "amber" }) {
  const max = Math.max(...values);
  const min = Math.min(...values);
  const range = max - min || 1;
  const points = values
    .map((v, i) => {
      const x = (i / (values.length - 1)) * 100;
      const y = 26 - ((v - min) / range) * 20;
      return `${x},${y}`;
    })
    .join(" ");
  const stroke = tone === "emerald" ? "var(--color-mint)" : "var(--color-champagne-gold)";

  return (
    <svg viewBox="0 0 100 28" preserveAspectRatio="none" aria-hidden="true" className="mt-3 h-7 w-full">
      <polygon points={`0,28 ${points} 100,28`} fill={stroke} fillOpacity="0.14" />
      <polyline points={points} fill="none" stroke={stroke} strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

function KpiIcon({ id }: { id: string }) {
  switch (id) {
    case "pipeline":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="size-4">
          <rect x="3" y="7" width="18" height="13" rx="2" />
          <path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
        </svg>
      );
    case "leads":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="size-4">
          <circle cx="9" cy="8" r="3.5" />
          <path d="M3 20a6 6 0 0 1 12 0M19 8v6m-3-3h6" />
        </svg>
      );
    case "win-rate":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="size-4">
          <circle cx="12" cy="12" r="8" />
          <circle cx="12" cy="12" r="3" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="size-4">
          <path d="M12 2 2 12l10 10 10-10L12 2Z" />
          <circle cx="12" cy="12" r="2" />
        </svg>
      );
  }
}

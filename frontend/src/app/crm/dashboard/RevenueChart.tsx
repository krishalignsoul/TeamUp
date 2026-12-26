"use client";

import { useRef, useState } from "react";
import { useCrmData } from "@/app/crm/layout/CrmDataProvider";
import { MONTHLY_REVENUE, QUARTERLY_REVENUE, REVENUE_SUMMARY, STRIPED_FILL } from "@/content/crm/Dashboard/dashboard";

export default function RevenueChart() {
  const { darkMode, period, setPeriod } = useCrmData();
  const [activeBarIndex, setActiveBarIndex] = useState<number | null>(null);
  const [tooltipPos, setTooltipPos] = useState<{
    x: number;
    y: number;
    width: number;
    height: number;
  } | null>(null);
  const chartAreaRef = useRef<HTMLDivElement>(null);

  const series = period === "month" ? MONTHLY_REVENUE : QUARTERLY_REVENUE;
  const highlightedPoint = activeBarIndex !== null ? series[activeBarIndex] : null;
  const maxRevenue = period === "month" ? 800000 : 2000000;
  const goalRatio = Math.min(100, (series[0].goal / maxRevenue) * 100);

  const handleChartMouseMove = (event: React.MouseEvent<HTMLDivElement>) => {
    const rect = chartAreaRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0) return;
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    const barIndex = Math.min(
      series.length - 1,
      Math.max(0, Math.floor((x / rect.width) * series.length)),
    );
    setActiveBarIndex(barIndex);
    setTooltipPos({ x, y, width: rect.width, height: rect.height });
  };

  const handleChartMouseLeave = () => {
    setActiveBarIndex(null);
    setTooltipPos(null);
  };

  return (
    <section className="rounded-2xl border border-border bg-card p-5 xl:col-span-8">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-baseline gap-2">
            <h2 className="text-sm font-semibold text-heading">{REVENUE_SUMMARY.title}</h2>
            <span className="text-xs text-secondary-text">{REVENUE_SUMMARY.period}</span>
          </div>
          <div className="mt-2 flex flex-wrap items-center gap-2.5">
            <span className="text-2xl font-bold tracking-tight text-heading sm:text-3xl">
              {REVENUE_SUMMARY.value}
            </span>
            <span
              className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                darkMode ? "bg-dark-forest text-mint" : "bg-soft-mint text-deep-emerald"
              }`}
            >
              ↗ {REVENUE_SUMMARY.delta}
            </span>
            <span className="text-xs text-secondary-text">{REVENUE_SUMMARY.comparison}</span>
          </div>
        </div>

        <div className="inline-flex rounded-xl border border-border bg-background p-0.5 text-xs">
          {(["month", "quarter"] as const).map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => {
                setPeriod(mode);
                setActiveBarIndex(null);
                setTooltipPos(null);
              }}
              className={`cursor-pointer rounded-lg px-3 py-1.5 font-semibold capitalize transition ${
                period === mode
                  ? "bg-card-hover text-heading shadow-xs"
                  : "text-secondary-text hover:text-heading"
              }`}
            >
              {mode}
            </button>
          ))}
        </div>
      </div>

      {/* Bar chart */}
      <div className="relative mt-6 h-56 pl-10">
        <div className="pointer-events-none absolute inset-y-6 left-0 flex flex-col justify-between text-[10px] text-secondary-text">
          <span>{period === "month" ? "₹8L" : "₹20L"}</span>
          <span>{period === "month" ? "₹6L" : "₹15L"}</span>
          <span>{period === "month" ? "₹4L" : "₹10L"}</span>
          <span>{period === "month" ? "₹2L" : "₹5L"}</span>
          <span>₹0</span>
        </div>

        {/* Dashed goal line */}
        <div
          className="pointer-events-none absolute inset-x-0 left-10 border-t border-dashed border-champagne-gold/80"
          style={{ bottom: `calc(${goalRatio}% + 1.5rem - ${goalRatio * 0.16}px)` }}
        >
          <span
            className={`absolute -top-4 right-1 text-[10px] font-semibold ${
              darkMode ? "text-champagne-gold" : "text-warning"
            }`}
          >
            {period === "month" ? "Monthly goal ₹5.93L" : "Quarterly goal ₹16.5L"}
          </span>
        </div>

        {/* Bars */}
        <div
          ref={chartAreaRef}
          onMouseMove={handleChartMouseMove}
          onMouseLeave={handleChartMouseLeave}
          className="relative flex h-full items-end gap-2 pb-6 pt-4 sm:gap-3"
        >
          {series.map((item, index) => {
            const heightPct = Math.max(12, Math.round((item.total / maxRevenue) * 100));
            const isSelected = index === activeBarIndex;
            return (
              <button
                key={item.label}
                type="button"
                onFocus={(event) => {
                  const areaRect = chartAreaRef.current?.getBoundingClientRect();
                  const btnRect = event.currentTarget.getBoundingClientRect();
                  setActiveBarIndex(index);
                  if (areaRect) {
                    setTooltipPos({
                      x: btnRect.left - areaRect.left + btnRect.width / 2,
                      y: 40,
                      width: areaRect.width,
                      height: areaRect.height,
                    });
                  }
                }}
                onBlur={(event) => {
                  if (!chartAreaRef.current?.contains(event.relatedTarget)) {
                    handleChartMouseLeave();
                  }
                }}
                className="group flex h-full flex-1 cursor-pointer flex-col items-center justify-end gap-2 outline-none"
              >
                <div className="flex w-full flex-1 items-end">
                  <div
                    style={{
                      height: `${heightPct}%`,
                      backgroundImage: STRIPED_FILL,
                    }}
                    className={`w-full rounded-t-md border transition-all duration-200 ${
                      isSelected
                        ? "border-mint shadow-[0_0_20px_-4px] shadow-mint/50"
                        : "border-emerald/50 opacity-85 group-hover:border-mint group-hover:opacity-100"
                    }`}
                  />
                </div>
                <span className={`text-[11px] font-medium ${isSelected ? "text-heading" : "text-secondary-text"}`}>
                  {item.label}
                </span>
              </button>
            );
          })}

          {/* Floating breakdown tooltip (hover-only, follows cursor) */}
          {highlightedPoint && tooltipPos && (
            <div
              style={{
                left:
                  tooltipPos.x > tooltipPos.width - 224
                    ? Math.max(8, tooltipPos.x - 220)
                    : tooltipPos.x + 14,
                top: Math.max(4, Math.min(tooltipPos.height - 140, tooltipPos.y - 48)),
              }}
              className="pointer-events-none absolute z-20 w-52 rounded-xl border border-border bg-card/95 p-3 shadow-2xl backdrop-blur-md transition-[left,top] duration-75 ease-out"
            >
              <p className="text-[11px] font-medium text-secondary-text">{highlightedPoint.label}</p>
              <p className="mt-0.5 text-sm font-bold text-heading">
                ₹{highlightedPoint.total.toLocaleString("en-IN")}
              </p>
              <div className="mt-2 space-y-1">
                {highlightedPoint.breakdown.map((entry) => (
                  <div key={entry.label} className="flex items-center justify-between text-[11px]">
                    <span className="flex items-center gap-1.5 text-body-text">
                      <span className="size-1.5 rounded-full" style={{ backgroundColor: entry.color }} />
                      {entry.label}
                    </span>
                    <span className="font-semibold text-heading">
                      ₹{entry.amount.toLocaleString("en-IN")}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

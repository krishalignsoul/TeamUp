"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { CRM_ROUTES } from "@/constants/routes";
import {
  DASHBOARD_HEADER,
  INITIAL_PIPELINE_STAGES,
  KPI_METRICS,
  MONTHLY_REVENUE,
  QUARTERLY_REVENUE,
  QUARTER_TARGET,
  SIDEBAR_PRIMARY_NAV,
  SIDEBAR_SECONDARY_NAV,
  TOP_MARKETS,
  type PipelineStage,
} from "./dashboardData";

const STRIPED_FILL =
  "repeating-linear-gradient(-45deg, color-mix(in srgb, var(--color-mint) 32%, transparent) 0px, color-mix(in srgb, var(--color-mint) 32%, transparent) 3px, color-mix(in srgb, var(--color-dark-forest) 86%, transparent) 3px, color-mix(in srgb, var(--color-dark-forest) 86%, transparent) 8px)";

export default function DashboardView() {
  const [activeNav, setActiveNav] = useState("dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [period, setPeriod] = useState<"month" | "quarter">("month");
  const [activeBarIndex, setActiveBarIndex] = useState<number | null>(null);
  const [tooltipPos, setTooltipPos] = useState<{
    x: number;
    y: number;
    width: number;
    height: number;
  } | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [stages, setStages] = useState<PipelineStage[]>(INITIAL_PIPELINE_STAGES);
  const [dealModalOpen, setDealModalOpen] = useState(false);
  const [dealName, setDealName] = useState("");
  const [dealAmount, setDealAmount] = useState("");
  const [dealStage, setDealStage] = useState("discovery");
  const [toast, setToast] = useState("");
  const [darkMode, setDarkMode] = useState(true);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const chartAreaRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(""), 2800);
    return () => window.clearTimeout(timer);
  }, [toast]);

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

  const filteredStages = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return stages;
    return stages.filter((stage) => stage.name.toLowerCase().includes(q));
  }, [searchQuery, stages]);

  const filteredMarkets = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return TOP_MARKETS;
    return TOP_MARKETS.filter(
      (market) => market.name.toLowerCase().includes(q) || market.code.toLowerCase().includes(q),
    );
  }, [searchQuery]);

  const handleExport = () => {
    const rows = [
      ["Period", "Revenue (INR)", "Goal (INR)"],
      ...series.map((item) => [item.label, String(item.total), String(item.goal)]),
    ];
    const csv = rows.map((r) => r.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `teamup-crm-${period}-revenue.csv`;
    link.click();
    URL.revokeObjectURL(url);
    setToast("Exported revenue report CSV.");
  };

  const handleCreateDeal = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const numeric = Number(dealAmount.replace(/[^\d.]/g, ""));
    if (!dealName.trim() || !numeric) return;

    setStages((prev) =>
      prev.map((stage) =>
        stage.id === dealStage
          ? {
              ...stage,
              dealsCount: stage.dealsCount + 1,
              percent: Math.min(96, stage.percent + 5),
            }
          : stage,
      ),
    );
    setToast(`Added "${dealName.trim()}" to pipeline.`);
    setDealName("");
    setDealAmount("");
    setDealModalOpen(false);
  };

  return (
    <div
      data-theme={darkMode ? "dark" : undefined}
      className="min-h-dvh bg-background p-2 text-body-text transition-colors duration-200 sm:p-4"
    >
      <div className="mx-auto flex min-h-[calc(100dvh-1rem)] max-w-[1440px] overflow-hidden rounded-2xl border border-border bg-background shadow-[0_28px_70px_-24px] shadow-dark-forest/45 sm:min-h-[calc(100dvh-2rem)]">
        {/* Mobile sidebar backdrop */}
        {sidebarOpen && (
          <button
            type="button"
            aria-label="Close navigation menu"
            onClick={() => setSidebarOpen(false)}
            className="fixed inset-0 z-30 bg-dark-forest/60 lg:hidden"
          />
        )}

        {/* Sidebar */}
        <aside
          className={`fixed inset-y-0 left-0 z-40 flex w-60 shrink-0 flex-col border-r border-border bg-sidebar p-4 transition-transform duration-200 lg:static lg:translate-x-0 ${
            sidebarOpen ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          <div className="flex items-center gap-3 px-2 py-1.5">
            <div className="grid size-9 place-items-center rounded-xl bg-mint/15 text-mint ring-1 ring-mint/30">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="size-5">
                <path d="M7 4h6a5 5 0 0 1 0 10H7V4Z" />
                <path d="M7 14v6" />
              </svg>
            </div>
            <div className="leading-tight">
              <p className="text-base font-bold tracking-tight text-white">{DASHBOARD_HEADER.brand}</p>
              <p className="text-[11px] font-medium text-pale-green/70">{DASHBOARD_HEADER.brandSub}</p>
            </div>
          </div>

          <nav aria-label="CRM Navigation" className="mt-6 flex-1 space-y-1 overflow-y-auto pr-1">
            {SIDEBAR_PRIMARY_NAV.map((item) => {
              const isActive = activeNav === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setActiveNav(item.id);
                    setSidebarOpen(false);
                  }}
                  className={`flex w-full cursor-pointer items-center justify-between rounded-xl px-3 py-2 text-sm font-medium transition ${
                    isActive
                      ? "bg-active-menu font-semibold text-dark-forest shadow-sm shadow-bright-emerald/25"
                      : "text-pale-green/70 hover:bg-white/5 hover:text-white"
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <SidebarIcon id={item.id} />
                    {item.label}
                  </span>
                  {item.badge !== undefined && (
                    <span
                      className={`grid size-5 place-items-center rounded-full text-[11px] font-bold ${
                        isActive ? "bg-dark-forest/15 text-dark-forest" : "bg-deep-emerald text-mint"
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}

            <div className="my-3 border-t border-white/10" />

            {SIDEBAR_SECONDARY_NAV.map((item) => {
              const isActive = activeNav === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setActiveNav(item.id);
                    setSidebarOpen(false);
                  }}
                  className={`flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium transition ${
                    isActive
                      ? "bg-active-menu font-semibold text-dark-forest"
                      : "text-pale-green/70 hover:bg-white/5 hover:text-white"
                  }`}
                >
                  <SidebarIcon id={item.id} />
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Cloud storage widget */}
          <div className="mt-4 rounded-xl border border-white/10 bg-white/5 p-3.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-white">{DASHBOARD_HEADER.storageLabel}</span>
              <span className="font-semibold text-champagne-gold">{DASHBOARD_HEADER.storagePercent}%</span>
            </div>
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-black/30">
              <div
                className="h-full rounded-full bg-mint"
                style={{ width: `${DASHBOARD_HEADER.storagePercent}%` }}
              />
            </div>
            <p className="mt-2 text-[11px] text-pale-green/70">{DASHBOARD_HEADER.storageDetail}</p>
          </div>
        </aside>

        {/* Main Workspace */}
        <div className="flex min-w-0 flex-1 flex-col">
          {/* Top bar */}
          <header className="flex items-center justify-between gap-3 border-b border-border bg-card/60 px-4 py-3 sm:px-6">
            <div className="flex min-w-0 flex-1 items-center gap-2.5">
              <button
                type="button"
                aria-label="Open navigation menu"
                onClick={() => setSidebarOpen(true)}
                className="grid size-9 shrink-0 cursor-pointer place-items-center rounded-xl border border-border bg-card text-heading lg:hidden"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="size-4">
                  <path d="M4 7h16M4 12h16M4 17h16" />
                </svg>
              </button>

              <div className="flex h-10 w-full max-w-md items-center gap-2.5 rounded-xl border border-border bg-card px-3 focus-within:border-emerald">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="size-4 shrink-0 text-secondary-text">
                  <circle cx="11" cy="11" r="7" />
                  <path d="m20 20-3.5-3.5" />
                </svg>
                <input
                  ref={searchInputRef}
                  type="search"
                  value={searchQuery}
                  onChange={(event) => setSearchQuery(event.target.value)}
                  placeholder={DASHBOARD_HEADER.searchPlaceholder}
                  aria-label={DASHBOARD_HEADER.searchPlaceholder}
                  className="min-w-0 flex-1 bg-transparent text-xs text-heading outline-none placeholder:text-secondary-text sm:text-sm"
                />
                <kbd className="hidden rounded-md border border-border bg-background px-1.5 py-0.5 text-[10px] font-semibold text-secondary-text sm:inline-block">
                  {DASHBOARD_HEADER.shortcut}
                </kbd>
              </div>
            </div>

            <div className="flex items-center gap-2 sm:gap-2.5">
              <button
                type="button"
                aria-label="Notifications"
                onClick={() => setToast("3 unread messages in TeamUp CRM.")}
                className="relative grid size-9 cursor-pointer place-items-center rounded-xl border border-border bg-card text-heading transition hover:border-emerald"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="size-4">
                  <path d="M6 8a6 6 0 1 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
                  <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
                </svg>
                <span className="absolute right-2 top-2 size-1.5 rounded-full bg-warning" />
              </button>

              <button
                type="button"
                aria-label="Toggle color theme"
                onClick={() => setDarkMode((prev) => !prev)}
                className="grid size-9 cursor-pointer place-items-center rounded-xl border border-border bg-card text-heading transition hover:border-emerald"
              >
                {darkMode ? (
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="size-4">
                    <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
                  </svg>
                ) : (
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="size-4">
                    <circle cx="12" cy="12" r="4" />
                    <path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M4.93 19.07l1.41-1.41m11.32-11.32 1.41-1.41" />
                  </svg>
                )}
              </button>

              <div className="hidden items-center -space-x-2 pl-1 sm:flex">
                {DASHBOARD_HEADER.avatars.map((src, idx) => (
                  <Image
                    key={src}
                    src={src}
                    alt={`Team member ${idx + 1}`}
                    width={30}
                    height={30}
                    className="size-7 rounded-full border-2 border-card object-cover"
                  />
                ))}
                <span className="grid size-7 place-items-center rounded-full border border-border bg-card text-[10px] font-bold text-secondary-text">
                  {DASHBOARD_HEADER.teamCountLabel}
                </span>
              </div>

              <Link
                href={CRM_ROUTES.root}
                className="rounded-xl border border-border bg-card px-2.5 py-1.5 text-xs font-semibold text-secondary-text transition hover:border-emerald hover:text-heading"
              >
                Sign out
              </Link>
            </div>
          </header>

          {/* Content */}
          <main className="flex-1 space-y-4 overflow-y-auto p-4 sm:p-6">
            {/* Greeting + actions */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-xs font-medium text-secondary-text">{DASHBOARD_HEADER.dateLabel}</p>
                <h1 className="mt-1 font-serif text-2xl font-bold tracking-tight text-heading sm:text-3xl">
                  {DASHBOARD_HEADER.greeting}
                </h1>
                <p className="mt-1 text-xs text-secondary-text sm:text-sm">{DASHBOARD_HEADER.summary}</p>
              </div>

              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={handleExport}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-border bg-card px-3.5 py-2 text-xs font-semibold text-heading transition hover:border-emerald"
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="size-3.5">
                    <path d="M12 3v12m0 0-4-4m4 4 4-4M4 19h16" />
                  </svg>
                  {DASHBOARD_HEADER.exportLabel}
                </button>
                <button
                  type="button"
                  onClick={() => setDealModalOpen(true)}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-button-gradient px-4 py-2 text-xs font-bold text-white shadow-sm shadow-dark-forest/25 transition hover:brightness-110"
                >
                  <span>+</span>
                  {DASHBOARD_HEADER.newDealLabel}
                </button>
              </div>
            </div>

            {toast && (
              <div
                role="status"
                className="rounded-xl border border-mint/40 bg-deep-emerald/25 px-3.5 py-2 text-xs font-medium text-emerald dark:text-mint"
              >
                {toast}
              </div>
            )}

            {/* Top Grid: Revenue booked + Quarter target */}
            <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
              <section className="rounded-2xl border border-border bg-card p-5 xl:col-span-8">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex items-baseline gap-2">
                      <h2 className="text-sm font-semibold text-heading">Revenue booked</h2>
                      <span className="text-xs text-secondary-text">2026 · won deals</span>
                    </div>
                    <div className="mt-2 flex flex-wrap items-center gap-2.5">
                      <span className="text-2xl font-bold tracking-tight text-heading sm:text-3xl">
                        ₹48,95,570
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                          darkMode ? "bg-dark-forest text-mint" : "bg-soft-mint text-deep-emerald"
                        }`}
                      >
                        ↗ +19.2%
                      </span>
                      <span className="text-xs text-secondary-text">vs. the same days of 2025</span>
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

              {/* Quarter target radial arc */}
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
            </div>

            {/* Middle Row: 4 KPI Sparkline Cards */}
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

            {/* Bottom Row: Pipeline by stage + Top markets */}
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
              <section className="rounded-2xl border border-border bg-card p-5 lg:col-span-7">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-baseline gap-2">
                    <h2 className="text-sm font-semibold text-heading">Pipeline by stage</h2>
                    <span className="text-xs text-secondary-text">₹8.48L open</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveNav("deals")}
                    className={`cursor-pointer text-xs font-semibold hover:underline ${
                      darkMode ? "text-mint" : "text-emerald"
                    }`}
                  >
                    Board →
                  </button>
                </div>

                <div className="mt-4 space-y-4">
                  {filteredStages.map((stage) => (
                    <div key={stage.id} className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <div className="flex items-center gap-2.5">
                          <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-background px-2.5 py-0.5 font-medium text-heading">
                            <span className="size-1.5 rounded-full" style={{ backgroundColor: stage.dotColor }} />
                            {stage.name}
                          </span>
                          <span className="text-secondary-text">{stage.dealsCount} deals</span>
                        </div>
                        <span className="font-semibold text-heading">{stage.amount}</span>
                      </div>
                      <div className="h-3.5 w-full overflow-hidden rounded-md bg-background">
                        <div
                          style={{
                            width: `${stage.percent}%`,
                            backgroundImage: STRIPED_FILL,
                          }}
                          className="h-full rounded-md border border-mint/45"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              <section className="rounded-2xl border border-border bg-card p-5 lg:col-span-5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-baseline gap-2">
                    <h2 className="text-sm font-semibold text-heading">Top markets</h2>
                    <span className="text-xs text-secondary-text">2026 to date</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveNav("reports")}
                    className={`cursor-pointer text-xs font-semibold hover:underline ${
                      darkMode ? "text-mint" : "text-emerald"
                    }`}
                  >
                    All →
                  </button>
                </div>

                <div className="mt-4 space-y-4">
                  {filteredMarkets.map((market) => (
                    <div key={market.code} className="flex items-center gap-3">
                      <span
                        className={`grid size-8 shrink-0 place-items-center rounded-full border border-border bg-background text-[11px] font-bold ${
                          darkMode ? "text-mint" : "text-emerald"
                        }`}
                      >
                        {market.code}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-semibold text-heading">{market.name}</span>
                          <span className="font-semibold text-heading">{market.amount}</span>
                        </div>
                        <div className="mt-1.5 flex items-center gap-2">
                          <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-background">
                            <div
                              className="h-full rounded-full bg-bright-emerald"
                              style={{ width: `${market.percent}%` }}
                            />
                          </div>
                          <span className="text-[10px] font-medium text-secondary-text">{market.share}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            </div>
          </main>
        </div>
      </div>

      {/* New deal modal */}
      {dealModalOpen && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-dark-forest/70 p-4 backdrop-blur-sm">
          <form
            onSubmit={handleCreateDeal}
            className="w-full max-w-md rounded-2xl border border-border bg-card p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-heading">New CRM Deal</h2>
              <button
                type="button"
                aria-label="Close modal"
                onClick={() => setDealModalOpen(false)}
                className="cursor-pointer rounded-lg px-2 py-1 text-sm text-secondary-text hover:text-heading"
              >
                ✕
              </button>
            </div>

            <div className="mt-4 space-y-3">
              <div>
                <label htmlFor="deal-name" className="block text-xs font-semibold text-secondary-text">
                  Deal / Venue Name
                </label>
                <input
                  id="deal-name"
                  required
                  value={dealName}
                  onChange={(event) => setDealName(event.target.value)}
                  placeholder="e.g. Greenfield Arena Corporate League"
                  className="mt-1 h-10 w-full rounded-xl border border-border bg-background px-3 text-sm text-heading outline-none focus:border-emerald"
                />
              </div>
              <div>
                <label htmlFor="deal-amount" className="block text-xs font-semibold text-secondary-text">
                  Estimated Value (₹)
                </label>
                <input
                  id="deal-amount"
                  required
                  value={dealAmount}
                  onChange={(event) => setDealAmount(event.target.value)}
                  placeholder="e.g. 85000"
                  className="mt-1 h-10 w-full rounded-xl border border-border bg-background px-3 text-sm text-heading outline-none focus:border-emerald"
                />
              </div>
              <div>
                <label htmlFor="deal-stage" className="block text-xs font-semibold text-secondary-text">
                  Pipeline Stage
                </label>
                <select
                  id="deal-stage"
                  value={dealStage}
                  onChange={(event) => setDealStage(event.target.value)}
                  className="mt-1 h-10 w-full rounded-xl border border-border bg-background px-3 text-sm text-heading outline-none focus:border-emerald"
                >
                  {stages.map((stage) => (
                    <option key={stage.id} value={stage.id}>
                      {stage.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setDealModalOpen(false)}
                className="cursor-pointer rounded-xl border border-border bg-background px-4 py-2 text-xs font-semibold text-secondary-text hover:text-heading"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="cursor-pointer rounded-xl bg-button-gradient px-4 py-2 text-xs font-bold text-white"
              >
                Create Deal
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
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

function SidebarIcon({ id }: { id: string }) {
  switch (id) {
    case "dashboard":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="size-4">
          <rect x="3" y="3" width="7" height="7" rx="1.5" />
          <rect x="14" y="3" width="7" height="7" rx="1.5" />
          <rect x="3" y="14" width="7" height="7" rx="1.5" />
          <rect x="14" y="14" width="7" height="7" rx="1.5" />
        </svg>
      );
    case "analytics":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="size-4">
          <path d="M21 12A9 9 0 1 1 12 3v9h9Z" />
        </svg>
      );
    case "leads":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="size-4">
          <circle cx="10" cy="8" r="3.5" />
          <path d="M4 20a6 6 0 0 1 12 0M19 8v5m-2.5-2.5h5" />
        </svg>
      );
    case "deals":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="size-4">
          <rect x="3" y="7" width="18" height="13" rx="2" />
          <path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
        </svg>
      );
    case "venues":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="size-4">
          <path d="M4 21V7l8-4 8 4v14M9 21v-5h6v5" />
        </svg>
      );
    case "contacts":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="size-4">
          <circle cx="9" cy="8" r="3" />
          <path d="M3 19a6 6 0 0 1 12 0M16 11a3 3 0 1 0 0-6m3 14a5 5 0 0 0-3-4.6" />
        </svg>
      );
    case "calendar":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="size-4">
          <rect x="3" y="5" width="18" height="16" rx="2" />
          <path d="M16 3v4M8 3v4M3 10h18" />
        </svg>
      );
    case "campaigns":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="size-4">
          <path d="m3 11 14-6v14L3 13v-2Zm14 2a3 3 0 0 0 0-4" />
        </svg>
      );
    case "messages":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="size-4">
          <path d="M4 5h16a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H8l-4 3V7a2 2 0 0 1 2-2Z" />
        </svg>
      );
    case "team":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="size-4">
          <rect x="3" y="5" width="18" height="14" rx="2" />
          <circle cx="9" cy="11" r="2" />
          <path d="M6 16a3 3 0 0 1 6 0M14 10h4m-4 4h4" />
        </svg>
      );
    case "reports":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="size-4">
          <path d="M6 20V10M12 20V4M18 20v-7" />
        </svg>
      );
    case "settings":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="size-4">
          <circle cx="12" cy="12" r="3" />
          <path d="M12 2v2m0 16v2m10-10h-2M4 12H2m17.07-7.07-1.41 1.41M6.34 17.66l-1.41 1.41m14.14 0-1.41-1.41M6.34 6.34 4.93 4.93" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="size-4">
          <circle cx="12" cy="12" r="9" />
          <path d="M9.5 9a2.5 2.5 0 0 1 5 0c0 2-2.5 2-2.5 4m0 3.5h.01" />
        </svg>
      );
  }
}

"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, type CSSProperties } from "react";
import { CRM_ROUTES, TURF_ROUTES } from "@/constants/routes";
import { StatusChip } from "@/components/PanelUI/PanelUI";
import { TURF_NAV, turfPanel } from "@/content/TurfPanel/navigation";
import { useTurfData } from "./TurfDataProvider";

export default function TurfShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { business, toast } = useTurfData();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [darkMode, setDarkMode] = useState(true);

  return (
    <div
      data-theme={darkMode ? "dark" : undefined}
      style={
        {
          "--accent": darkMode ? "var(--color-mint)" : "var(--color-emerald)",
          "--danger": darkMode ? "#FCA5A5" : "#B91C1C",
        } as CSSProperties
      }
      className={`min-h-dvh bg-background p-2 text-body-text transition-colors duration-200 sm:p-4 ${
        darkMode ? "scheme-dark" : "scheme-light"
      }`}
    >
      <div className="mx-auto flex min-h-[calc(100dvh-1rem)] max-w-[1440px] overflow-hidden rounded-2xl border border-border bg-background shadow-[0_28px_70px_-24px] shadow-dark-forest/45 sm:min-h-[calc(100dvh-2rem)] lg:h-[calc(100dvh-2rem)]">
        {sidebarOpen && (
          <button
            type="button"
            aria-label="Close navigation menu"
            onClick={() => setSidebarOpen(false)}
            className="fixed inset-0 z-30 bg-dark-forest/60 lg:hidden"
          />
        )}

        <aside
          className={`fixed inset-y-0 left-0 z-40 flex w-60 shrink-0 flex-col border-r border-border bg-sidebar p-4 transition-[transform,visibility] duration-200 lg:visible lg:static lg:translate-x-0 ${
            sidebarOpen ? "visible translate-x-0" : "invisible -translate-x-full"
          }`}
        >
          <Link href={TURF_ROUTES.dashboard} className="flex items-center gap-3 px-2 py-1.5">
            <span className="grid size-9 place-items-center rounded-xl bg-mint/15 text-mint ring-1 ring-mint/30">
              <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="size-5">
                <path d="M7 4h6a5 5 0 0 1 0 10H7V4Z" />
                <path d="M7 14v6" />
              </svg>
            </span>
            <span className="leading-tight">
              <span className="block text-base font-bold tracking-tight text-white">{turfPanel.brand}</span>
              <span className="block text-[11px] font-medium text-pale-green/70">{turfPanel.brandSub}</span>
            </span>
          </Link>

          <nav aria-label="Turf Owner navigation" className="mt-5 flex-1 space-y-4 overflow-y-auto pr-1">
            {TURF_NAV.map((group) => (
              <div key={group.label}>
                <p className="px-3 pb-1 text-[11px] font-medium text-pale-green/60">{group.label}</p>
                <ul className="space-y-0.5">
                  {group.items.map((item) => {
                    const isActive = pathname === item.href || item.related?.includes(pathname);
                    return (
                      <li key={item.id}>
                        <Link
                          href={item.href}
                          aria-current={isActive ? "page" : undefined}
                          onClick={() => setSidebarOpen(false)}
                          className={`flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium transition focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-mint ${
                            isActive
                              ? "bg-active-menu font-semibold text-dark-forest shadow-sm shadow-bright-emerald/25"
                              : "text-pale-green/70 hover:bg-white/5 hover:text-white"
                          }`}
                        >
                          <SidebarIcon id={item.id} />
                          {item.label}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </nav>

          <div className="mt-4 rounded-xl border border-white/10 bg-white/5 p-3.5">
            <p className="text-xs font-semibold text-champagne-gold">{turfPanel.demoTitle}</p>
            <p className="mt-1 text-[11px] leading-relaxed text-pale-green/70">{turfPanel.demoNote}</p>
          </div>
        </aside>

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="flex items-center justify-between gap-3 border-b border-border bg-card/60 px-4 py-3 sm:px-6">
            <div className="flex min-w-0 items-center gap-2.5">
              <button
                type="button"
                aria-label="Open navigation menu"
                aria-expanded={sidebarOpen}
                onClick={() => setSidebarOpen(true)}
                className="grid size-9 shrink-0 cursor-pointer place-items-center rounded-xl border border-border bg-card text-heading lg:hidden"
              >
                <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="size-4">
                  <path d="M4 7h16M4 12h16M4 17h16" />
                </svg>
              </button>
              <p className="truncate text-sm font-semibold text-heading">{business.name}</p>
              <span className="hidden sm:block">
                <StatusChip status={business.approval} />
              </span>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                aria-label={darkMode ? "Use light theme" : "Use dark theme"}
                onClick={() => setDarkMode((prev) => !prev)}
                className="grid size-9 cursor-pointer place-items-center rounded-xl border border-border bg-card text-heading transition hover:border-emerald"
              >
                <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="size-4">
                  {darkMode ? (
                    <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
                  ) : (
                    <>
                      <circle cx="12" cy="12" r="4" />
                      <path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M4.93 19.07l1.41-1.41m11.32-11.32 1.41-1.41" />
                    </>
                  )}
                </svg>
              </button>
              <Link
                href={CRM_ROUTES.root}
                className="rounded-xl border border-border bg-card px-3 py-2 text-xs font-semibold text-secondary-text transition hover:border-emerald hover:text-heading"
              >
                {turfPanel.signOut}
              </Link>
            </div>
          </header>

          <main className="flex-1 p-4 sm:p-6 lg:overflow-y-auto">{children}</main>
        </div>
      </div>

      <div role="status" className="pointer-events-none fixed inset-x-4 bottom-4 z-50 flex justify-center sm:bottom-8">
        {toast && (
          <p className="max-w-lg rounded-xl border border-mint/40 bg-card px-4 py-3 text-sm font-medium text-heading shadow-2xl">
            {toast}
          </p>
        )}
      </div>
    </div>
  );
}

function SidebarIcon({ id }: { id: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="size-4 shrink-0">
      {ICON_PATHS[id]}
    </svg>
  );
}

const ICON_PATHS: Record<string, React.ReactNode> = {
  dashboard: (
    <>
      <rect x="3" y="3" width="7" height="7" rx="1.5" />
      <rect x="14" y="3" width="7" height="7" rx="1.5" />
      <rect x="3" y="14" width="7" height="7" rx="1.5" />
      <rect x="14" y="14" width="7" height="7" rx="1.5" />
    </>
  ),
  turf: <path d="M4 21V7l8-4 8 4v14M9 21v-5h6v5" />,
  grounds: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="1.5" />
      <path d="M12 5v14" />
      <circle cx="12" cy="12" r="2.5" />
    </>
  ),
  slots: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </>
  ),
  bookings: (
    <>
      <rect x="3" y="5" width="18" height="16" rx="2" />
      <path d="M16 3v4M8 3v4M3 10h18" />
    </>
  ),
  policies: <path d="M6 3h9l4 4v14H6V3Zm3 9h7m-7 4h7M9 8h3" />,
  tournaments: <path d="M7 4h10v5a5 5 0 0 1-10 0V4Zm0 2H4a3 3 0 0 0 3 4m10-4h3a3 3 0 0 1-3 4m-5 4v4m-4 3h8" />,
  offers: (
    <>
      <path d="M3 12V4h8l10 10-8 8L3 12Z" />
      <circle cx="7.5" cy="8.5" r="1" />
    </>
  ),
  reviews: <path d="m12 3 2.7 5.6 6.1.8-4.5 4.3 1.1 6.1L12 16.9l-5.4 2.9 1.1-6.1-4.5-4.3 6.1-.8L12 3Z" />,
  subscription: <path d="M4 7h13l-3-3m6 13H7l3 3M4 7v5m16 5v-5" />,
  earnings: <path d="M6 20V10M12 20V4M18 20v-7" />,
  withdrawals: (
    <>
      <rect x="3" y="6" width="18" height="13" rx="2" />
      <path d="M3 10h18M7 15h4" />
    </>
  ),
  support: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M9.5 9a2.5 2.5 0 0 1 5 0c0 2-2.5 2-2.5 4m0 3.5h.01" />
    </>
  ),
};

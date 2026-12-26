"use client";

import Link from "next/link";
import { StatusChip } from "@/components/PanelUI/PanelUI";
import { CRM_ROUTES } from "@/constants/routes";
import { turfPanel } from "@/content/TurfPanel/layout";
import { useTurfData } from "./TurfDataProvider";

export interface TurfHeaderProps {
  darkMode: boolean;
  onToggleTheme: () => void;
  sidebarOpen: boolean;
  onOpenSidebar: () => void;
}

export default function Header({ darkMode, onToggleTheme, sidebarOpen, onOpenSidebar }: TurfHeaderProps) {
  const { business } = useTurfData();

  return (
    <header className="flex items-center justify-between gap-3 border-b border-border bg-card/60 px-4 py-3 sm:px-6">
      <div className="flex min-w-0 items-center gap-2.5">
        <button
          type="button"
          aria-label="Open navigation menu"
          aria-expanded={sidebarOpen}
          onClick={onOpenSidebar}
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
          onClick={onToggleTheme}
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
  );
}

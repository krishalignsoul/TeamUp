"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { crmNavigationConfig, crmSecondaryNavigation } from "@/config/crm/navigation.config";
import { crmLayoutContent } from "@/content/crm/layout";

export interface CrmSidebarProps {
  open: boolean;
  onClose: () => void;
}

export default function Sidebar({ open, onClose }: CrmSidebarProps) {
  const pathname = usePathname();
  const { brandName, workspaceLabel, storage } = crmLayoutContent;

  return (
    <>
      {open && (
        <button
          type="button"
          aria-label="Close navigation menu"
          onClick={onClose}
          className="fixed inset-0 z-30 bg-dark-forest/60 lg:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-60 shrink-0 flex-col border-r border-border bg-sidebar p-4 transition-transform duration-200 lg:static lg:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full"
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
            <p className="text-base font-bold tracking-tight text-white">{brandName}</p>
            <p className="text-[11px] font-medium text-pale-green/70">{workspaceLabel}</p>
          </div>
        </div>

        <nav aria-label="CRM Navigation" className="mt-6 flex-1 space-y-1 overflow-y-auto pr-1">
          {crmNavigationConfig.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.id}
                href={item.href}
                aria-current={isActive ? "page" : undefined}
                onClick={onClose}
                className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-sm font-medium transition ${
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
              </Link>
            );
          })}

          <div className="my-3 border-t border-white/10" />

          {crmSecondaryNavigation.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.id}
                href={item.href}
                aria-current={isActive ? "page" : undefined}
                onClick={onClose}
                className={`flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium transition ${
                  isActive
                    ? "bg-active-menu font-semibold text-dark-forest"
                    : "text-pale-green/70 hover:bg-white/5 hover:text-white"
                }`}
              >
                <SidebarIcon id={item.id} />
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Cloud storage widget */}
        <div className="mt-4 rounded-xl border border-white/10 bg-white/5 p-3.5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-white">{storage.label}</span>
            <span className="font-semibold text-champagne-gold">{storage.percent}%</span>
          </div>
          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-black/30">
            <div
              className="h-full rounded-full bg-mint"
              style={{ width: `${storage.percent}%` }}
            />
          </div>
          <p className="mt-2 text-[11px] text-pale-green/70">{storage.detail}</p>
        </div>
      </aside>
    </>
  );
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

"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { TURF_NAV } from "@/config/turfpanel/navigation.config";
import { TURF_ROUTES } from "@/constants/routes";
import { turfPanel } from "@/content/TurfPanel/layout";

export interface TurfSidebarProps {
  open: boolean;
  onClose: () => void;
}

export default function Sidebar({ open, onClose }: TurfSidebarProps) {
  const pathname = usePathname();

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
        className={`fixed inset-y-0 left-0 z-40 flex w-60 shrink-0 flex-col border-r border-border bg-sidebar p-4 transition-[transform,visibility] duration-200 lg:visible lg:static lg:translate-x-0 ${
          open ? "visible translate-x-0" : "invisible -translate-x-full"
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
                        onClick={onClose}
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
    </>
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

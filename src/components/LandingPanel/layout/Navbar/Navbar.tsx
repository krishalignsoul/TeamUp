"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { EyeButton } from "@/components/common";
import { ASSETS, LANDING_ROUTES } from "@/constants";

const CENTER_LINKS = [
  { label: "FAQ", href: LANDING_ROUTES.FAQ },
  { label: "Blog", href: LANDING_ROUTES.BLOG },
  { label: "Contact Us", href: LANDING_ROUTES.CONTACT },
  { label: "About Us", href: LANDING_ROUTES.ABOUT },
];

export default function Navbar() {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [isMoving, setIsMoving] = useState(false);
  const [lensStyle, setLensStyle] = useState<{
    left: number;
    width: number;
    visible: boolean;
  }>({ left: 0, width: 0, visible: false });

  const trackRef = useRef<HTMLDivElement>(null);
  const linkRefs = useRef<(HTMLAnchorElement | null)[]>([]);
  const moveTimerRef = useRef<number | null>(null);

  const isRouteActive = useCallback(
    (href: string) => {
      if (href === LANDING_ROUTES.HOME) return pathname === LANDING_ROUTES.HOME;
      return pathname === href || pathname.startsWith(`${href}/`);
    },
    [pathname]
  );

  const activeRouteIdx = CENTER_LINKS.findIndex((link) => isRouteActive(link.href));
  const targetIdx = hoveredIdx !== null ? hoveredIdx : activeRouteIdx;

  useEffect(() => {
    const updateLens = () => {
      if (targetIdx < 0) {
        setLensStyle((prev) => (prev.visible ? { ...prev, visible: false } : prev));
        return;
      }
      const el = linkRefs.current[targetIdx];
      if (!el) return;
      setLensStyle((prev) => {
        const changed = prev.left !== el.offsetLeft || prev.width !== el.offsetWidth;
        if (changed && prev.visible) {
          setIsMoving(true);
          if (moveTimerRef.current) window.clearTimeout(moveTimerRef.current);
          moveTimerRef.current = window.setTimeout(() => setIsMoving(false), 160);
        }
        return {
          left: el.offsetLeft,
          width: el.offsetWidth,
          visible: true,
        };
      });
    };

    updateLens();
    window.addEventListener("resize", updateLens);
    return () => {
      window.removeEventListener("resize", updateLens);
    };
  }, [targetIdx]);

  useEffect(() => {
    return () => {
      if (moveTimerRef.current) window.clearTimeout(moveTimerRef.current);
    };
  }, []);

  return (
    <header className="sticky top-3 z-50 px-4 sm:px-6 lg:px-8">
      <nav
        aria-label="Primary Navigation"
        className="liquid-glass mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 rounded-full px-4 sm:px-6"
      >
        {/* Left: TeamUp Brand */}
        <Link
          href={LANDING_ROUTES.HOME}
          onClick={() => setMobileMenuOpen(false)}
          aria-current={pathname === LANDING_ROUTES.HOME ? "page" : undefined}
          className="flex shrink-0 items-center gap-2.5 rounded-full px-1 py-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#16a34a]"
        >
          <span className="flex size-9 items-center justify-center rounded-xl bg-white p-0.5 shadow-sm ring-1 ring-black/5">
            <Image
              src={ASSETS.BRAND.MARK}
              alt="TeamUp logo"
              width={32}
              height={32}
              priority
              className="h-8 w-8 object-contain"
            />
          </span>
          <span className="text-lg font-bold tracking-tight text-[#0f1a14]">TeamUp</span>
        </Link>

        {/* Middle: Liquid Glass Tabs (track + lens appear only when hovered or on an active tab route) */}
        <div
          ref={trackRef}
          onMouseLeave={() => setHoveredIdx(null)}
          className={`relative hidden items-center rounded-full border p-1 transition-all duration-200 lg:flex ${
            lensStyle.visible
              ? "border-black/[0.06] bg-black/[0.045] shadow-[inset_0_1px_3px_rgba(11,31,20,0.1)]"
              : "border-transparent bg-transparent shadow-none"
          }`}
        >
          {/* Sliding Thick Liquid-Glass Lens */}
          <span
            aria-hidden="true"
            style={{
              left: `${lensStyle.left}px`,
              width: `${lensStyle.width}px`,
              opacity: lensStyle.visible ? 1 : 0,
              transform: isMoving
                ? "scaleX(1.07) scaleY(0.92)"
                : "scaleX(1) scaleY(1)",
              transition:
                "left 420ms cubic-bezier(0.34, 1.45, 0.64, 1), width 420ms cubic-bezier(0.34, 1.45, 0.64, 1), transform 280ms cubic-bezier(0.34, 1.56, 0.64, 1), opacity 180ms ease",
            }}
            className="pointer-events-none absolute inset-y-1 rounded-full bg-gradient-to-b from-white/95 via-white/75 to-white/55 shadow-[0_4px_14px_rgba(11,31,20,0.12),inset_0_1.5px_1px_rgba(255,255,255,0.95),inset_0_-1.5px_2px_rgba(11,31,20,0.08)] ring-1 ring-white/80 backdrop-blur-md"
          >
            {/* Subtle Rim Rainbow Glint */}
            <span
              className="absolute inset-0 rounded-full opacity-55"
              style={{
                background:
                  "linear-gradient(125deg, rgba(163,230,53,0.28) 0%, rgba(56,189,248,0.18) 38%, rgba(255,255,255,0) 65%, rgba(244,114,182,0.2) 100%)",
              }}
            />
          </span>

          {CENTER_LINKS.map((link, idx) => {
            const active = isRouteActive(link.href);
            const coveredByLens = targetIdx === idx;
            return (
              <Link
                key={link.href}
                ref={(el) => {
                  linkRefs.current[idx] = el;
                }}
                href={link.href}
                onMouseEnter={() => setHoveredIdx(idx)}
                onFocus={() => setHoveredIdx(idx)}
                onBlur={() => setHoveredIdx(null)}
                aria-current={active ? "page" : undefined}
                className={`relative z-10 rounded-full px-4 py-1.5 text-sm transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#16a34a] ${
                  coveredByLens || active
                    ? "font-semibold text-[#0b1f14]"
                    : "font-medium text-[#4b6355] hover:text-[#0f1a14]"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </div>

        {/* Right: Login & Sign Up EyeButtons */}
        <div className="hidden items-center gap-2.5 lg:flex">
          <EyeButton
            label="Log in"
            href={LANDING_ROUTES.LOGIN}
            variant="outline"
            ariaCurrent={isRouteActive(LANDING_ROUTES.LOGIN) ? "page" : undefined}
            className="!border-[#d5ddd7] !bg-white !text-[#0f1a14] hover:!border-[#0b1f14]"
          />
          <EyeButton
            label="Sign up"
            href={LANDING_ROUTES.SIGNUP}
            variant="primary"
            ariaCurrent={isRouteActive(LANDING_ROUTES.SIGNUP) ? "page" : undefined}
            className="!bg-[#0b1f14] !text-white hover:!bg-[#163a26]"
          />
        </div>

        {/* Mobile Menu Button */}
        <button
          type="button"
          onClick={() => setMobileMenuOpen((prev) => !prev)}
          aria-expanded={mobileMenuOpen}
          aria-controls="mobile-nav-menu"
          aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
          className="inline-flex items-center justify-center rounded-full p-2 text-[#4b6355] transition-colors hover:bg-[#f6f8f5] hover:text-[#0f1a14] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#16a34a] lg:hidden"
        >
          {mobileMenuOpen ? (
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          ) : (
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" />
            </svg>
          )}
        </button>
      </nav>

      {/* Mobile Dropdown Menu */}
      {mobileMenuOpen && (
        <div
          id="mobile-nav-menu"
          className="liquid-glass mx-auto mt-2 max-w-6xl rounded-3xl p-4 lg:hidden"
        >
          <div className="flex flex-col gap-1">
            {CENTER_LINKS.map((link) => {
              const active = isRouteActive(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  aria-current={active ? "page" : undefined}
                  className={`rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                    active ? "bg-[#e8f8ee] text-[#15803d]" : "text-[#4b6355] hover:bg-[#f6f8f5] hover:text-[#0f1a14]"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
            <div className="mt-3 grid grid-cols-2 gap-2.5 border-t border-[#e3e8e4] pt-3">
              <EyeButton
                label="Log in"
                href={LANDING_ROUTES.LOGIN}
                variant="outline"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full !border-[#d5ddd7] !bg-white py-2.5 !text-[#0f1a14]"
              />
              <EyeButton
                label="Sign up"
                href={LANDING_ROUTES.SIGNUP}
                variant="primary"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full !bg-[#0b1f14] py-2.5 !text-white"
              />
            </div>
          </div>
        </div>
      )}
    </header>
  );
}

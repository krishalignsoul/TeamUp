"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { CENTER_LINKS } from "@/config/landingpanel/navigation.config";
import { ROUTES } from "@/constants/routes";
import { headerContent } from "@/content/LandingPanel";
import AuthButtons from "./AuthButtons";
import styles from "./Header.module.css";
import NavBall from "./NavBall";

/** Half of the links stand on each side of the halfway line. */
const MIDDLE = Math.ceil(CENTER_LINKS.length / 2);
const HALVES = [CENTER_LINKS.slice(0, MIDDLE), CENTER_LINKS.slice(MIDDLE)];

export default function Header() {
  const pathname = usePathname();
  // Remembers the page it was opened on, so moving to another page closes it
  const [menuPath, setMenuPath] = useState<string | null>(null);
  const isMenuOpen = menuPath === pathname;
  const aimRef = useRef<HTMLElement | null>(null);
  const wakeRef = useRef<() => void>(() => undefined);
  const toggleRef = useRef<HTMLButtonElement>(null);

  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);
  const current = (href: string) => (isActive(href) ? "page" : undefined);

  const handleReady = useCallback((wake: () => void) => {
    wakeRef.current = wake;
  }, []);

  // The ball rolls to whatever is pointed at or focused, and back again afterwards
  const aim = (e: React.SyntheticEvent) => {
    aimRef.current = (e.target as HTMLElement).closest<HTMLElement>("a");
    wakeRef.current();
  };
  const letGo = () => {
    aimRef.current = null;
    wakeRef.current();
  };
  const aimProps = { onPointerOver: aim, onPointerLeave: letGo, onFocus: aim, onBlur: letGo };

  useEffect(() => {
    if (!isMenuOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setMenuPath(null);
      toggleRef.current?.focus();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [isMenuOpen]);

  return (
    <header className="sticky top-3 z-50 px-4 sm:px-6 lg:px-8">
      <nav data-primary-navigation="" aria-label={headerContent.navigation} className={styles.pitch}>
        <Link
          href={ROUTES.home}
          data-brand=""
          onClick={() => setMenuPath(null)}
          aria-current={pathname === ROUTES.home ? "page" : undefined}
          className={styles.brand}
        >
          <span className="flex size-9 items-center justify-center rounded-xl bg-white p-0.5 shadow-sm">
            <Image src={headerContent.logo} alt={headerContent.logoAlt} width={32} height={32} priority className="h-8 w-8 object-contain" />
          </span>
          <span className="text-xl font-bold tracking-tight">{headerContent.brand}</span>
        </Link>
        <span aria-hidden="true" className={styles.turf} />

        <div className={styles.links} {...aimProps}>
          {HALVES.map((half) => (
            <div key={half[0].href} className={styles.half}>
              {half.map((link) => (
                <Link key={link.href} href={link.href} aria-current={current(link.href)} className={styles.link}>
                  {link.label}
                </Link>
              ))}
            </div>
          ))}
        </div>

        <div className={styles.actions} {...aimProps}>
          <AuthButtons pathname={pathname} />
        </div>

        <button
          ref={toggleRef}
          type="button"
          onClick={() => setMenuPath(isMenuOpen ? null : pathname)}
          aria-expanded={isMenuOpen}
          aria-controls="mobile-nav-menu"
          aria-label={isMenuOpen ? headerContent.closeMenu : headerContent.openMenu}
          className={styles.toggle}
        >
          <span />
          <span />
        </button>
        <span aria-hidden="true" className={styles.goal} />
        <NavBall aimRef={aimRef} onReady={handleReady} pathname={pathname} />
      </nav>

      {isMenuOpen && (
        <div id="mobile-nav-menu" className={styles.menu}>
          <span aria-hidden="true" className={styles.turf} />
          <div className="relative">
            {CENTER_LINKS.map((link) => (
              <Link key={link.href} href={link.href} onClick={() => setMenuPath(null)} aria-current={current(link.href)} className={styles.link}>
                {link.label}
              </Link>
            ))}
            <div className="mt-6 grid grid-cols-2 gap-3">
              <AuthButtons pathname={pathname} onSelect={() => setMenuPath(null)} />
            </div>
          </div>
        </div>
      )}
    </header>
  );
}

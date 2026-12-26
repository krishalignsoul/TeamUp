"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type CSSProperties } from "react";
import { StageProvider } from "@/components/GroundStage/GroundStage";
import { ASSETS } from "@/constants/assets";
import { ROUTES, USER_ROUTES } from "@/constants/routes";
import { USER_NAV, userPanel } from "@/content/UserPanel/navigation";
import { getInitials } from "@/lib/userPanel";
import SideBall from "./SideBall";
import { useUserData } from "./UserDataProvider";
import styles from "./UserShell.module.css";

export default function UserShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { profile, wallet, invitations, friends, toast } = useUserData();
  const [menuPath, setMenuPath] = useState<string | null>(null);
  const [darkMode, setDarkMode] = useState(false);
  // The menu closes by itself when the page changes
  const isOpen = menuPath === pathname;

  const waiting: Record<string, number> = {
    invitations: invitations.filter((item) => item.direction === "Received" && item.status === "Pending").length,
    friends: Object.values(friends).filter((status) => status === "Received").length,
  };

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuPath(null);
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [isOpen]);

  return (
    <div
      data-theme={darkMode ? "dark" : undefined}
      style={{ "--accent": darkMode ? "#a3e635" : "#166534", "--danger": darkMode ? "#FCA5A5" : "#B91C1C" } as CSSProperties}
      className={`${styles.shell} bg-background text-body-text ${darkMode ? "scheme-dark" : "scheme-light"}`}
    >
      <a href="#user-main" className={styles.skip}>Skip to content</a>
      {isOpen && <button type="button" aria-label={userPanel.closeMenu} onClick={() => setMenuPath(null)} className={styles.cover} />}

      <aside id="user-menu" data-open={isOpen || undefined} className={styles.side}>
        <Link href={USER_ROUTES.dashboard} className={styles.brand}>
          <Image src={ASSETS.BRAND.MARK} alt="" width={36} height={36} className={styles.mark} />
          <span>
            <span className={styles.name}>{userPanel.brand}</span>
            <span className={styles.role}>{userPanel.brandSub}</span>
          </span>
        </Link>

        <nav aria-label="Player navigation" className={styles.nav}>
          <SideBall />
          {USER_NAV.map((group) => (
            <div key={group.label} role="group" aria-label={group.label} className={styles.group}>
              {group.items.map((item) => {
                const isActive = pathname === item.href || item.related?.includes(pathname);
                return (
                  <Link key={item.id} href={item.href} aria-current={isActive ? "page" : undefined} onClick={() => setMenuPath(null)} className={styles.link}>
                    {item.label}
                    {waiting[item.id] > 0 && (
                      <span className={styles.count}>
                        {waiting[item.id]}
                        <span className="sr-only"> waiting</span>
                      </span>
                    )}
                  </Link>
                );
              })}
            </div>
          ))}
        </nav>

        <div className={styles.note}>
          <strong>{userPanel.demoTitle}</strong>
          {userPanel.demoNote}
        </div>
      </aside>

      <div className={styles.page}>
        <div className={styles.bar}>
          <button type="button" aria-label={userPanel.openMenu} aria-expanded={isOpen} aria-controls="user-menu" onClick={() => setMenuPath(pathname)} className={`${styles.tool} ${styles.toggle}`}>
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="size-5">
              <path d="M4 7h16M4 12h16M4 17h16" />
            </svg>
          </button>
          <div className={styles.tools}>
            <Link href={USER_ROUTES.wallet} className={styles.coins}>
              <span aria-hidden="true" className={styles.coin}>T</span>
              {wallet.coins.toLocaleString("en-IN")} {userPanel.coins}
            </Link>
            <button type="button" aria-label={darkMode ? "Use light theme" : "Use dark theme"} onClick={() => setDarkMode((prev) => !prev)} className={styles.tool}>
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
            <Link href={USER_ROUTES.profile} aria-label={`Profile of ${profile.name}`} className={`${styles.tool} ${styles.me}`}>
              {getInitials(profile.name)}
            </Link>
            <Link href={ROUTES.login} className={styles.leave}>{userPanel.signOut}</Link>
          </div>
        </div>
        <main id="user-main" className={styles.content}>
          <StageProvider>{children}</StageProvider>
        </main>
      </div>

      <div role="status" className={styles.toast}>
        {toast && <p>{toast}</p>}
      </div>
    </div>
  );
}

"use client";

import Link from "next/link";
import { ROUTES, USER_ROUTES } from "@/constants/routes";
import { userPanel } from "@/content/UserPanel/layout";
import { getInitials } from "@/lib/userPanel";
import { useUserData } from "./UserDataProvider";
import styles from "./UserShell.module.css";

export interface UserHeaderProps {
  darkMode: boolean;
  onToggleTheme: () => void;
  sidebarOpen: boolean;
  onOpenSidebar: () => void;
}

export default function Header({ darkMode, onToggleTheme, sidebarOpen, onOpenSidebar }: UserHeaderProps) {
  const { profile, wallet } = useUserData();

  return (
    <div className={styles.bar}>
      <button type="button" aria-label={userPanel.openMenu} aria-expanded={sidebarOpen} aria-controls="user-menu" onClick={onOpenSidebar} className={`${styles.tool} ${styles.toggle}`}>
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="size-5">
          <path d="M4 7h16M4 12h16M4 17h16" />
        </svg>
      </button>
      <div className={styles.tools}>
        <Link href={USER_ROUTES.wallet} className={styles.coins}>
          <span aria-hidden="true" className={styles.coin}>T</span>
          {wallet.coins.toLocaleString("en-IN")} {userPanel.coins}
        </Link>
        <button type="button" aria-label={darkMode ? "Use light theme" : "Use dark theme"} onClick={onToggleTheme} className={styles.tool}>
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
  );
}

"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState, type CSSProperties } from "react";
import { StageProvider } from "@/components/GroundStage/GroundStage";
import Header from "./Header";
import Sidebar from "./Sidebar";
import { useUserData } from "./UserDataProvider";
import styles from "./UserShell.module.css";

export default function UserShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { toast } = useUserData();
  const [menuPath, setMenuPath] = useState<string | null>(null);
  const [darkMode, setDarkMode] = useState(false);
  // The menu closes by itself when the page changes
  const isOpen = menuPath === pathname;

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
      <Sidebar open={isOpen} onClose={() => setMenuPath(null)} />

      <div className={styles.page}>
        <Header
          darkMode={darkMode}
          onToggleTheme={() => setDarkMode((prev) => !prev)}
          sidebarOpen={isOpen}
          onOpenSidebar={() => setMenuPath(pathname)}
        />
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

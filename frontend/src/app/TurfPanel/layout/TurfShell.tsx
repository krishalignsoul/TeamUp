"use client";

import { useState, type CSSProperties } from "react";
import Header from "./Header";
import Sidebar from "./Sidebar";
import { useTurfData } from "./TurfDataProvider";

export default function TurfShell({ children }: { children: React.ReactNode }) {
  const { toast } = useTurfData();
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
        <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

        <div className="flex min-w-0 flex-1 flex-col">
          <Header
            darkMode={darkMode}
            onToggleTheme={() => setDarkMode((prev) => !prev)}
            sidebarOpen={sidebarOpen}
            onOpenSidebar={() => setSidebarOpen(true)}
          />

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

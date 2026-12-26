"use client";

import { useState } from "react";
import { useCrmData } from "./CrmDataProvider";
import Header from "./Header";
import Sidebar from "./Sidebar";

export interface CrmShellProps {
  title: string;
  subtitle?: string;
  eyebrow?: string;
  actions?: React.ReactNode;
  children?: React.ReactNode;
}

export default function CrmShell({ title, subtitle, eyebrow, actions, children }: CrmShellProps) {
  const { darkMode, toast } = useCrmData();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div
      data-theme={darkMode ? "dark" : undefined}
      className="min-h-dvh bg-background p-2 text-body-text transition-colors duration-200 sm:p-4"
    >
      <div className="mx-auto flex min-h-[calc(100dvh-1rem)] max-w-[1440px] overflow-hidden rounded-2xl border border-border bg-background shadow-[0_28px_70px_-24px] shadow-dark-forest/45 sm:min-h-[calc(100dvh-2rem)]">
        <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

        <div className="flex min-w-0 flex-1 flex-col">
          <Header onOpenSidebar={() => setSidebarOpen(true)} />

          <main className="flex-1 space-y-4 overflow-y-auto p-4 sm:p-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                {eyebrow && <p className="text-xs font-medium text-secondary-text">{eyebrow}</p>}
                <h1 className="mt-1 font-serif text-2xl font-bold tracking-tight text-heading sm:text-3xl">{title}</h1>
                {subtitle && <p className="mt-1 text-xs text-secondary-text sm:text-sm">{subtitle}</p>}
              </div>
              {actions}
            </div>

            {toast && (
              <div
                role="status"
                className="rounded-xl border border-mint/40 bg-deep-emerald/25 px-3.5 py-2 text-xs font-medium text-emerald dark:text-mint"
              >
                {toast}
              </div>
            )}

            {children}
          </main>
        </div>
      </div>
    </div>
  );
}

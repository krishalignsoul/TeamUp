"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { signOutLink } from "@/config/crm/navigation.config";
import { crmLayoutContent } from "@/content/crm/layout";
import { useCrmData } from "./CrmDataProvider";

export interface CrmHeaderProps {
  onOpenSidebar: () => void;
}

export default function Header({ onOpenSidebar }: CrmHeaderProps) {
  const { darkMode, setDarkMode, searchQuery, setSearchQuery, notify } = useCrmData();
  const { searchPlaceholder, shortcut, unreadMessage, avatars, teamCountLabel } = crmLayoutContent;
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <header className="flex items-center justify-between gap-3 border-b border-border bg-card/60 px-4 py-3 sm:px-6">
      <div className="flex min-w-0 flex-1 items-center gap-2.5">
        <button
          type="button"
          aria-label="Open navigation menu"
          onClick={onOpenSidebar}
          className="grid size-9 shrink-0 cursor-pointer place-items-center rounded-xl border border-border bg-card text-heading lg:hidden"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="size-4">
            <path d="M4 7h16M4 12h16M4 17h16" />
          </svg>
        </button>

        <div className="flex h-10 w-full max-w-md items-center gap-2.5 rounded-xl border border-border bg-card px-3 focus-within:border-emerald">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="size-4 shrink-0 text-secondary-text">
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5" />
          </svg>
          <input
            ref={searchInputRef}
            type="search"
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            placeholder={searchPlaceholder}
            aria-label={searchPlaceholder}
            className="min-w-0 flex-1 bg-transparent text-xs text-heading outline-none placeholder:text-secondary-text sm:text-sm"
          />
          <kbd className="hidden rounded-md border border-border bg-background px-1.5 py-0.5 text-[10px] font-semibold text-secondary-text sm:inline-block">
            {shortcut}
          </kbd>
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-2.5">
        <button
          type="button"
          aria-label="Notifications"
          onClick={() => notify(unreadMessage)}
          className="relative grid size-9 cursor-pointer place-items-center rounded-xl border border-border bg-card text-heading transition hover:border-emerald"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="size-4">
            <path d="M6 8a6 6 0 1 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
            <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
          </svg>
          <span className="absolute right-2 top-2 size-1.5 rounded-full bg-warning" />
        </button>

        <button
          type="button"
          aria-label="Toggle color theme"
          onClick={() => setDarkMode((prev) => !prev)}
          className="grid size-9 cursor-pointer place-items-center rounded-xl border border-border bg-card text-heading transition hover:border-emerald"
        >
          {darkMode ? (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="size-4">
              <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
            </svg>
          ) : (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="size-4">
              <circle cx="12" cy="12" r="4" />
              <path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M4.93 19.07l1.41-1.41m11.32-11.32 1.41-1.41" />
            </svg>
          )}
        </button>

        <div className="hidden items-center -space-x-2 pl-1 sm:flex">
          {avatars.map((src, idx) => (
            <Image
              key={src}
              src={src}
              alt={`Team member ${idx + 1}`}
              width={30}
              height={30}
              className="size-7 rounded-full border-2 border-card object-cover"
            />
          ))}
          <span className="grid size-7 place-items-center rounded-full border border-border bg-card text-[10px] font-bold text-secondary-text">
            {teamCountLabel}
          </span>
        </div>

        <Link
          href={signOutLink.href}
          className="rounded-xl border border-border bg-card px-2.5 py-1.5 text-xs font-semibold text-secondary-text transition hover:border-emerald hover:text-heading"
        >
          {signOutLink.label}
        </Link>
      </div>
    </header>
  );
}

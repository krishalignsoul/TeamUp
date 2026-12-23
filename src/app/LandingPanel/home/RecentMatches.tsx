"use client";

import Image from "next/image";
import { STICKY_THEMES } from "@/config/landingpanel/theme.config";
import { useState } from "react";
import { FILTER_OPTIONS, RECENT_MATCHES, matchBoard } from "@/content/LandingPanel/Home/matches";

export default function RecentMatches() {
  const [selectedSport, setSelectedSport] = useState(FILTER_OPTIONS[0]);
  const [query, setQuery] = useState("");

  const visibleMatches = RECENT_MATCHES.filter((match) => {
    const matchesSport =
      selectedSport === FILTER_OPTIONS[0] || match.sport === selectedSport;
    const q = query.trim().toLowerCase();
    const matchesQuery =
      !q ||
      match.title.toLowerCase().includes(q) ||
      match.sport.toLowerCase().includes(q) ||
      match.location.toLowerCase().includes(q);
    return matchesSport && matchesQuery;
  });

  return (
    <section id="recent-matches" className="scroll-mt-24 border-t border-white/60 py-20">
      <div className="mx-auto max-w-6xl px-5 sm:px-6 lg:px-8">
        {/* Notice Board Heading */}
        <div className="mx-auto mb-10 max-w-2xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#d5e0d9] bg-white px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#16a34a]">
            <span className="size-1.5 rounded-full bg-[#16a34a]" aria-hidden="true" />
            {matchBoard.eyebrow}
          </span>
          <h2 className="mt-3 text-3xl font-bold tracking-tight text-[#0f1a14] sm:text-5xl">
            {matchBoard.title}{" "}
            <span className="font-editorial italic font-normal text-[#ea580c]">
              {matchBoard.subtitle}
            </span>
          </h2>
          <p className="mt-3 text-sm text-[#4b6355] sm:text-base">
            {matchBoard.description}
          </p>
        </div>

        {/* Filter Pills & Search */}
        <div className="mb-6 flex flex-col items-center justify-between gap-4 sm:flex-row">
          <div
            className="flex flex-wrap justify-center gap-2"
            role="group"
            aria-label={matchBoard.filterLabel}
          >
            {FILTER_OPTIONS.map((sport) => {
              const active = selectedSport === sport;
              return (
                <button
                  key={sport}
                  type="button"
                  onClick={() => setSelectedSport(sport)}
                  className={`rounded-full border px-4 py-2 text-xs font-semibold transition-colors ${
                    active
                      ? "border-[#0b1f14] bg-[#0b1f14] text-white"
                      : "border-[#d5ddd7] bg-white text-[#4b6355] hover:border-[#0b1f14] hover:text-[#0f1a14]"
                  }`}
                >
                  {sport}
                </button>
              );
            })}
          </div>

          <div className="w-full sm:w-64">
            <label htmlFor="match-board-search" className="sr-only">
              {matchBoard.searchLabel}
            </label>
            <input
              id="match-board-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={matchBoard.searchPlaceholder}
              className="w-full rounded-full border border-[#d5ddd7] bg-white px-4 py-2 text-xs text-[#0f1a14] placeholder:text-[#6b8576] focus:border-[#16a34a] focus:outline-none"
            />
          </div>
        </div>

        {/* Wooden-Framed Community Corkboard */}
        <div
          className="rounded-[28px] border-[10px] border-[#c8a97e] bg-[#ece3cf] p-5 shadow-[0_20px_50px_rgba(15,26,20,0.12),inset_0_2px_12px_rgba(92,64,32,0.18)] sm:p-8"
          style={{
            backgroundImage:
              "radial-gradient(rgba(120, 88, 48, 0.14) 1px, transparent 1px)",
            backgroundSize: "14px 14px",
          }}
        >
          {/* Corkboard Top Bar */}
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-[#d4c5a8] pb-4">
            <div className="flex items-center gap-2.5">
              <span className="size-2.5 rounded-full bg-[#16a34a]" aria-hidden="true" />
              <h3 className="text-sm font-bold text-[#2b2116] sm:text-base">
                {matchBoard.boardTitle}
              </h3>
              <span className="rounded-full bg-[#dfd3ba] px-2.5 py-0.5 text-[11px] font-semibold text-[#5c4932]">
                {visibleMatches.length} {matchBoard.countLabel}
              </span>
            </div>
            <span className="rounded-full bg-white/75 px-3 py-1 text-[11px] font-semibold text-[#5c4932]">
              {matchBoard.preview}
            </span>
          </div>

          {visibleMatches.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#bfa984] bg-white/50 p-10 text-center text-sm text-[#5c4932]">
              {matchBoard.empty}
            </div>
          ) : (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {visibleMatches.map((match, idx) => {
                const spotsLeft = Math.max(match.maxPlayers - match.playersJoined, 0);
                const theme = STICKY_THEMES[idx % STICKY_THEMES.length];

                return (
                  <article
                    key={match.id}
                    className={`relative flex flex-col justify-between gap-4 rounded-xl border p-5 pt-7 shadow-[0_8px_20px_rgba(65,45,18,0.12)] transition-all duration-200 hover:z-10 hover:rotate-0 hover:-translate-y-1 hover:shadow-[0_14px_28px_rgba(65,45,18,0.18)] ${theme.bg} ${theme.border} ${theme.tilt}`}
                  >
                    {/* Pushpin */}
                    <span
                      aria-hidden="true"
                      className={`absolute left-1/2 top-2.5 size-3.5 -translate-x-1/2 rounded-full shadow-[0_2px_4px_rgba(0,0,0,0.35)] ring-2 ring-white/60 ${theme.pin}`}
                    />

                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`rounded-md px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${theme.badge}`}
                        >
                          {match.sport}
                        </span>
                        <span className="text-[11px] font-semibold text-[#5c4932]">
                          {match.status}
                        </span>
                      </div>

                      <h4 className="text-lg font-bold leading-snug text-[#1c1917]">
                        {match.title}
                      </h4>

                      <p className="text-xs font-medium text-[#57534e]">
                        {match.dateTime}
                      </p>
                    </div>

                    <div className="space-y-3 border-t border-black/10 pt-3">
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <Image
                          src={match.imageUrl}
                          alt=""
                          width={28}
                          height={28}
                          className="size-7 shrink-0 rounded-md object-cover"
                        />
                        <span className="mr-auto truncate font-medium text-[#44403c]">
                          {match.location}
                        </span>
                        <span
                          className={`shrink-0 font-bold ${
                            spotsLeft > 0 ? "text-[#15803d]" : "text-[#78716c]"
                          }`}
                        >
                          {spotsLeft > 0 ? `${spotsLeft} ${matchBoard.spotsLeft}` : matchBoard.full}
                        </span>
                      </div>

                      <div className="flex items-center justify-between rounded-lg bg-[#0b1f14] px-3.5 py-2 text-xs font-semibold text-white">
                        <span>{matchBoard.joined}</span>
                        <span className="text-[#a3e635]">
                          {match.playersJoined} / {match.maxPlayers}
                        </span>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

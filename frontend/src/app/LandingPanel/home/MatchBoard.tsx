"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { ROUTES } from "@/constants/routes";
import { listingLabels } from "@/content/LandingPanel/Home/listings";
import { matchBoard } from "@/content/LandingPanel/Home/matches";
import { SPORT_CATEGORIES } from "@/content/LandingPanel/Home/sports";
import type { PublicMatch } from "@/content/LandingPanel/landing.types";
import { formatShortDay, getAreas, getCategoryId, getMatchStatus, openPlaces } from "@/lib/sports";
import { formatHour, formatMoney } from "@/lib/turfPanel";
import styles from "./MatchBoard.module.css";
import SelectField from "./SelectField";
import SquadPlaces from "./SquadPlaces";

const NO_FILTERS = { sport: "", area: "", date: "" };

export default function MatchBoard({ matches }: { matches: PublicMatch[] }) {
  const [filters, setFilters] = useState(NO_FILTERS);

  const shown = matches.filter(
    (match) =>
      (!filters.sport || getCategoryId(match.sport) === filters.sport) &&
      (!filters.area || match.area === filters.area) &&
      (!filters.date || match.date === filters.date),
  );
  const dates = [...new Set(matches.map((match) => match.date))];

  const fields = [
    {
      name: "sport" as const,
      label: matchBoard.sport,
      all: listingLabels.allSports,
      options: SPORT_CATEGORIES.filter((sport) => matches.some((match) => getCategoryId(match.sport) === sport.id)).map((sport) => ({
        value: sport.id,
        label: sport.name,
      })),
    },
    {
      name: "area" as const,
      label: matchBoard.area,
      all: listingLabels.allAreas,
      options: getAreas(matches).map((area) => ({ value: area, label: area })),
    },
  ];

  return (
    <>
      <div role="group" aria-label={matchBoard.filtersLabel} className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div role="group" aria-label={matchBoard.date} className="-mx-5 flex gap-2 overflow-x-auto px-5 [scrollbar-width:none] sm:mx-0 sm:px-0">
          {["", ...dates].map((date) => {
            const [weekday, day, month] = date ? formatShortDay(date).split(/,? /) : [matchBoard.allDates, "", ""];
            return (
              <button
                key={date}
                type="button"
                aria-pressed={filters.date === date}
                onClick={() => setFilters((prev) => ({ ...prev, date }))}
                className={`relative flex h-[76px] min-w-[72px] shrink-0 flex-col items-center justify-center rounded-2xl px-3 text-sm font-medium transition-colors ${
                  filters.date === date ? "bg-[#0b1f14] text-white" : "bg-white/70 text-[#0f1a14] hover:bg-white"
                }`}
              >
                <span>{weekday}</span>
                {day && (
                  <span className="text-2xl font-bold leading-tight tracking-[-.03em]">
                    {day}
                    <span className="sr-only"> {month}</span>
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-2 gap-3 lg:w-[420px]">
          {fields.map((field) => (
            <SelectField
              key={field.name}
              label={field.label}
              value={filters[field.name]}
              options={[{ value: "", label: field.all }, ...field.options]}
              onChange={(value) => setFilters((prev) => ({ ...prev, [field.name]: value }))}
              className="bg-white hover:bg-[#fbfcf9]"
            />
          ))}
        </div>
      </div>

      <div aria-live="polite" className="mt-10">
        {shown.length === 0 ? (
          <div className="rounded-[24px] border border-dashed border-[#8f8b78] px-6 py-12 sm:px-10">
            <h3 className="text-xl font-bold text-[#0f1a14]">{matchBoard.noResultTitle}</h3>
            <p className="mt-2 text-base text-[#4b5a4f]">{matchBoard.noResultDescription}</p>
            <button
              type="button"
              onClick={() => setFilters(NO_FILTERS)}
              className="mt-5 rounded-full bg-[#0b1f14] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#163a26]"
            >
              {matchBoard.clear}
            </button>
          </div>
        ) : (
          <ul className="grid gap-x-7 gap-y-7 lg:grid-cols-2">
            {shown.map((match) => (
              <Ticket key={match.id} match={match} />
            ))}
          </ul>
        )}
      </div>
    </>
  );
}

function Ticket({ match }: { match: PublicMatch }) {
  const status = getMatchStatus(match);
  const open = openPlaces(match);
  const [weekday, day, month] = formatShortDay(match.date).split(/,? /);
  const [time, period] = formatHour(match.startHour).split(" ");

  return (
    <li className={styles.ticket}>
      <div className={styles.main}>
        <div className={styles.photo}>
          <Image src={match.turfPhoto} alt="" fill sizes="(max-width: 1024px) 90vw, 400px" className="object-cover" />
          <p className={styles.date}>
            <span className="text-sm font-semibold">{weekday}</span>
            <span className="text-5xl font-medium leading-[.9] tracking-[-.06em]">{day}</span>
            <span className="text-sm font-semibold">{month}</span>
          </p>
        </div>
        <div className="flex flex-1 flex-col p-5 sm:p-6">
          <p className="text-sm font-semibold text-[#15803d]">
            {match.sport}, {match.hours} {match.hours === 1 ? matchBoard.hour : matchBoard.hours}
          </p>
          <h3 className="mt-1.5 text-balance text-2xl font-bold leading-[1.08] tracking-[-.03em] text-[#0f1a14]">{match.title}</h3>
          <p className="mt-2 text-sm leading-relaxed text-[#4b5a4f]">
            {match.turfName}, {match.area}
          </p>
          <p className="text-sm text-[#4b5a4f]">
            {matchBoard.host} <span className="font-semibold text-[#0f1a14]">{match.host}</span>
          </p>
          <div className="mt-auto pt-5">
            <SquadPlaces capacity={match.capacity} confirmed={match.confirmed} />
            <p className="mt-2 text-sm text-[#4b5a4f]">
              {match.confirmed} of {match.capacity} {matchBoard.players}
            </p>
          </div>
        </div>
      </div>

      <div className={styles.stub} data-full={open === 0}>
        <p className="text-sm font-semibold">
          <span className="block text-xs font-medium opacity-80">{matchBoard.kickoff}</span>
          <span className="text-2xl font-bold tracking-[-.03em]">{time.replace(":00", "")}</span> {period}
        </p>
        <p className="text-sm">
          {open > 0 ? (
            <>
              <span className="block text-4xl font-medium leading-none tracking-[-.05em]">{open}</span>
              <span className="mt-1 block font-medium">{open === 1 ? matchBoard.placeOpen : matchBoard.placesOpen}</span>
            </>
          ) : (
            <span className="font-semibold">{matchBoard.full}</span>
          )}
          {status === "Almost full" && <span className="mt-0.5 block font-semibold text-[#ffcf73]">{status}</span>}
        </p>
        <div>
          <p className="text-sm">
            {match.fee === undefined ? (
              matchBoard.feeUnset
            ) : (
              <>
                <span className="text-lg font-bold">{formatMoney(match.fee)}</span> <span className="block text-xs">{matchBoard.each}</span>
              </>
            )}
          </p>
          <Link href={ROUTES.turfDetails(match.turfId)} aria-label={`${open > 0 ? matchBoard.book : matchBoard.viewTurf}: ${match.title}`} className={styles.action}>
            {open > 0 ? matchBoard.book : matchBoard.viewTurf}
          </Link>
        </div>
      </div>
    </li>
  );
}

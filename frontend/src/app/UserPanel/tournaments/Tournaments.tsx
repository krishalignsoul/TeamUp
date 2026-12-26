"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { useUserData } from "@/app/UserPanel/layout/UserDataProvider";
import { StageHeader } from "@/components/GroundStage/GroundStage";
import { CHALK_BUTTON, LINE_BUTTON, PageBody, Rows } from "@/components/PlayerUI/PlayerUI";
import { EmptyState, Field, INPUT_CLASS, StatusChip } from "@/components/PanelUI/PanelUI";
import { USER_ROUTES } from "@/constants/routes";
import { formatShortDay, getCategoryId } from "@/lib/sports";
import { formatDate, formatMoney } from "@/lib/turfPanel";
import { countTeams, getTournamentState } from "@/lib/userPanel";

export default function Tournaments() {
  const { tournaments, registrations, venues } = useUserData();
  const [sport, setSport] = useState("");
  const shown = tournaments.filter((item) => !sport || item.sport === sport).sort((a, b) => a.startsOn.localeCompare(b.startsOn));
  const first = shown[0] ?? tournaments[0];

  return (
    <>
      <StageHeader
        size="tall"
        shot={{ view: "cup", sport: getCategoryId(first.sport), hour: 19, cup: { title: first.title, plate: formatDate(first.startsOn).toUpperCase() } }}
        above="Next to be won"
        title={first.title}
        description={<>{first.description}<br />Starts {formatShortDay(first.startsOn)}</>}
      >
        <Link href={`${USER_ROUTES.tournamentDetails}?id=${first.id}`} className={CHALK_BUTTON}>See the tournament</Link>
      </StageHeader>
      <PageBody>
        <Field label="Sport" htmlFor="tournament-sport" className="max-w-56">
          <select id="tournament-sport" value={sport} onChange={(event) => setSport(event.target.value)} className={INPUT_CLASS}>
            <option value="">Any sport</option>
            {[...new Set(tournaments.map((item) => item.sport))].sort().map((item) => <option key={item}>{item}</option>)}
          </select>
        </Field>
        {shown.length === 0 ? (
          <EmptyState title="No tournaments here" text="Try another sport.">
            <button type="button" onClick={() => setSport("")} className={LINE_BUTTON}>Show all</button>
          </EmptyState>
        ) : (
          <Rows label="Tournaments">
            {shown.map((item, idx) => {
              const teams = countTeams(item, registrations);
              const venue = venues.find((entry) => entry.id === item.venueId);
              return (
                <li key={item.id} className="group relative flex flex-col sm:flex-row">
                  <div className="relative aspect-[16/8] shrink-0 overflow-hidden sm:aspect-auto sm:w-56">
                    <Image src={item.photos[0]} alt="" fill loading={idx < 2 ? "eager" : "lazy"} sizes="(max-width: 640px) 100vw, 224px" className="object-cover transition-transform duration-500 group-hover:scale-105 motion-reduce:transition-none" />
                  </div>
                  <div className="flex min-w-0 flex-1 flex-wrap items-center justify-between gap-x-6 gap-y-3 p-4 sm:p-5">
                    <div className="min-w-0 flex-1 basis-60">
                      <Link href={`${USER_ROUTES.tournamentDetails}?id=${item.id}`} className="text-lg font-bold tracking-tight text-heading outline-none after:absolute after:inset-0 focus-visible:after:outline-3 focus-visible:after:-outline-offset-3 focus-visible:after:outline-[#65a30d]">{item.title}</Link>
                      <p className="mt-0.5 text-sm text-secondary-text">{item.sport}, {venue?.turfName}, {venue?.area}</p>
                      <p className="mt-2 text-sm font-semibold text-heading">{formatShortDay(item.startsOn)}{item.endsOn !== item.startsOn && ` to ${formatShortDay(item.endsOn)}`}</p>
                      <p className="text-sm text-secondary-text">{teams} of {item.capacity} teams are in. Enter by {formatDate(item.registrationCloses)}.</p>
                    </div>
                    <div className="space-y-2 sm:text-right">
                      <p className="text-lg font-bold text-heading">{item.entryFee ? formatMoney(item.entryFee) : "Free"}<span className="text-sm font-medium text-secondary-text"> a team</span></p>
                      <StatusChip status={registrations.some((entry) => entry.tournamentId === item.id && entry.status === "Active") ? "You are entered" : getTournamentState(item, teams)} />
                    </div>
                  </div>
                </li>
              );
            })}
          </Rows>
        )}
      </PageBody>
    </>
  );
}

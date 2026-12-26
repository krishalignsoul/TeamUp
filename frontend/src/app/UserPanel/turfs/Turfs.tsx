"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { useUserData } from "@/app/UserPanel/layout/UserDataProvider";
import { StageHeader } from "@/components/GroundStage/GroundStage";
import { LINE_BUTTON, PageBody, Rows } from "@/components/PlayerUI/PlayerUI";
import { EmptyState, Field, INPUT_CLASS } from "@/components/PanelUI/PanelUI";
import { USER_ROUTES } from "@/constants/routes";
import { BOOKING_DAYS } from "@/content/UserPanel/bookings";
import { DEMO_HOUR, DEMO_TODAY } from "@/content/TurfPanel/grounds";
import type { Venue } from "@/content/UserPanel/user.types";
import { formatShortDay, getAreas, getCategoryId } from "@/lib/sports";
import { addDays, formatHour, formatMoney } from "@/lib/turfPanel";
import { getVenueSlots } from "@/lib/userPanel";

export default function Turfs() {
  const { venues, takenSlots } = useUserData();
  const [search, setSearch] = useState("");
  const [sport, setSport] = useState("");
  const [area, setArea] = useState("");

  const sports = [...new Set(venues.flatMap((venue) => venue.sports))].sort();
  const words = search.trim().toLowerCase();
  const shown = venues.filter(
    (venue) => (!sport || venue.sports.includes(sport)) && (!area || venue.area === area) && `${venue.turfName} ${venue.name} ${venue.area}`.toLowerCase().includes(words),
  );

  const findNextSlot = (venue: Venue) => {
    for (let day = 0; day < BOOKING_DAYS; day += 1) {
      const date = addDays(DEMO_TODAY, day);
      const slot = getVenueSlots(venue, date, takenSlots).find((item) => item.status === "Open");
      if (slot) return `${day === 0 ? "Today" : formatShortDay(date)}, ${formatHour(slot.hour)}`;
    }
    return "";
  };

  return (
    <>
      <StageHeader shot={{ view: "stand", sport: sport ? getCategoryId(sport) : "football", hour: DEMO_HOUR }} title="Book a ground" description="Pick a place to play. You choose the hour on the next page." />
      <PageBody>
        <div className="grid gap-3 sm:grid-cols-3">
          <Field label="Search" htmlFor="turf-search">
            <input id="turf-search" type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Name or area" className={INPUT_CLASS} />
          </Field>
          <Field label="Sport" htmlFor="turf-sport">
            <select id="turf-sport" value={sport} onChange={(event) => setSport(event.target.value)} className={INPUT_CLASS}>
              <option value="">Any sport</option>
              {sports.map((item) => <option key={item}>{item}</option>)}
            </select>
          </Field>
          <Field label="Area" htmlFor="turf-area">
            <select id="turf-area" value={area} onChange={(event) => setArea(event.target.value)} className={INPUT_CLASS}>
              <option value="">All areas</option>
              {getAreas(venues).map((item) => <option key={item}>{item}</option>)}
            </select>
          </Field>
        </div>

        {shown.length === 0 ? (
          <EmptyState title="No grounds match" text="Try another sport, or search in all areas.">
            <button type="button" onClick={() => { setSearch(""); setSport(""); setArea(""); }} className={LINE_BUTTON}>Clear filters</button>
          </EmptyState>
        ) : (
          <Rows label="Grounds">
            {shown.map((venue, idx) => (
              <li key={venue.id} className="group relative flex flex-col sm:flex-row">
                <div className="relative aspect-[16/9] shrink-0 overflow-hidden sm:aspect-auto sm:w-64">
                  <Image src={venue.photos[0]} alt="" fill loading={idx < 2 ? "eager" : "lazy"} sizes="(max-width: 640px) 100vw, 256px" className="object-cover transition-transform duration-500 group-hover:scale-105 motion-reduce:transition-none" />
                </div>
                <div className="flex min-w-0 flex-1 flex-wrap items-end justify-between gap-x-6 gap-y-3 p-4 sm:p-5">
                  <div className="min-w-0 flex-1 basis-64">
                    <Link
                      href={`${USER_ROUTES.turfDetails}?id=${venue.id}`}
                      className="text-lg font-bold tracking-tight text-heading outline-none after:absolute after:inset-0 focus-visible:after:outline-3 focus-visible:after:-outline-offset-3 focus-visible:after:outline-[#65a30d]"
                    >
                      {venue.turfName}, {venue.name}
                    </Link>
                    <p className="mt-0.5 text-sm text-secondary-text">{venue.area}, {venue.city}</p>
                    <p className="mt-2 text-sm text-body-text">{venue.description}</p>
                    <p className="mt-2 text-sm font-semibold text-heading">{venue.sports.join(", ")}</p>
                  </div>
                  <div className="sm:text-right">
                    <p className="text-xl font-bold text-heading">{formatMoney(venue.rate)}<span className="text-sm font-medium text-secondary-text"> an hour</span></p>
                    <p className="mt-0.5 text-sm text-(--accent)">{findNextSlot(venue) ? `Next free: ${findNextSlot(venue)}` : "Fully booked"}</p>
                  </div>
                </div>
              </li>
            ))}
          </Rows>
        )}
      </PageBody>
    </>
  );
}

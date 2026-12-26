"use client";

import Link from "next/link";
import { useState } from "react";
import { EmptyState, PageHeader, Panel, PRIMARY_BUTTON, SECONDARY_BUTTON, StatusChip, Tabs } from "@/components/PanelUI/PanelUI";
import { TURF_ROUTES } from "@/constants/routes";
import { DEMO_TODAY } from "@/content/TurfPanel/grounds";
import type { Tournament } from "@/content/TurfPanel/turf.types";
import { formatDate, formatMoney, isConfirmedEntrant } from "@/lib/turfPanel";
import { useTurfData } from "@/app/TurfPanel/layout/TurfDataProvider";

const FILTERS: ("All" | Tournament["status"])[] = ["All", "Published", "Draft", "Completed", "Cancelled"];

export default function MyTournaments() {
  const { tournaments, entrants } = useTurfData();
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("All");
  const shown = tournaments
    .filter((item) => filter === "All" || item.status === filter)
    .sort((a, b) => b.startsOn.localeCompare(a.startsOn));

  return (
    <div className="space-y-4">
      <PageHeader title="My Tournaments" description="Create events on your booked grounds and manage who takes part.">
        <Link href={TURF_ROUTES.tournamentEditor} className={PRIMARY_BUTTON}>Create tournament</Link>
      </PageHeader>

      <Tabs label="Filter tournaments" active={filter} onChange={setFilter} items={FILTERS.map((id) => ({ id, label: id }))} />

      {shown.length === 0 ? (
        <EmptyState title={`No ${filter.toLowerCase()} tournaments`} text="Choose another filter, or create a tournament." />
      ) : (
        <ul className="space-y-3">
          {shown.map((item) => {
            const entries = entrants.filter((entrant) => entrant.tournamentId === item.id);
            const confirmed = entries.filter((entrant) => isConfirmedEntrant(entrant, item.entryFee)).length;
            const waiting = entries.filter((entrant) => entrant.approval === "Pending").length;
            const needsResult = item.status === "Published" && item.endsOn < DEMO_TODAY;

            return (
              <li key={item.id}>
                <Panel>
                  <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="text-base font-bold text-heading">{item.title}</h2>
                        <StatusChip status={item.status} />
                      </div>
                      <p className="mt-1 text-sm text-secondary-text">
                        {item.sport}, {formatDate(item.startsOn)}
                        {item.endsOn !== item.startsOn && ` to ${formatDate(item.endsOn)}`}, {item.entryFee ? `${formatMoney(item.entryFee)} entry` : "free entry"}
                      </p>
                      <p className="mt-1 text-sm text-body-text">
                        {confirmed} of {item.capacity} places confirmed
                        {waiting > 0 && `, ${waiting} waiting for approval`}
                        {needsResult && ". Finished, so you can post the result"}
                      </p>
                    </div>
                    <div className="flex shrink-0 flex-wrap gap-2">
                      {(item.status === "Draft" || (item.status === "Published" && !needsResult)) && (
                        <Link href={`${TURF_ROUTES.tournamentEditor}?id=${item.id}`} className={SECONDARY_BUTTON}>Edit</Link>
                      )}
                      {item.status !== "Draft" && (
                        <Link href={`${TURF_ROUTES.manageTournament}?id=${item.id}${needsResult ? "&tab=results" : ""}`} className={SECONDARY_BUTTON}>
                          {needsResult ? "Post result" : "Manage"}
                        </Link>
                      )}
                    </div>
                  </div>
                </Panel>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

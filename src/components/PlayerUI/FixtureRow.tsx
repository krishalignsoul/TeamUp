"use client";

import Link from "next/link";
import { StatusChip } from "@/components/PanelUI/PanelUI";
import { useUserData } from "@/app/UserPanel/layout/UserDataProvider";
import { USER_ROUTES } from "@/constants/routes";
import type { Match } from "@/content/UserPanel/user.types";
import { formatShortDay } from "@/lib/sports";
import { formatHour, formatMoney } from "@/lib/turfPanel";
import { getMatchSpots, getMatchState } from "@/lib/userPanel";

/** One match on the fixture list: when, what, and how many places are left. */
export default function FixtureRow({ match, href, action }: { match: Match; href?: string; action?: React.ReactNode }) {
  const { spots, venues } = useUserData();
  const venue = venues.find((item) => item.id === match.groundId);
  const { confirmed, unpaid, open } = getMatchSpots(match, spots);
  const state = getMatchState(match, open);
  const filled = confirmed.length + unpaid.length;

  return (
    <li className="group relative grid grid-cols-[4.75rem_1fr_auto] items-center gap-x-4 gap-y-3 px-4 py-4 transition-colors hover:bg-[#a3e635]/8 sm:px-5 lg:grid-cols-[5rem_minmax(0,1fr)_10rem_4.5rem_9rem]">
      <div className="text-sm">
        <p className="text-base font-bold whitespace-nowrap text-heading tabular-nums">{formatHour(match.startHour).replace(":00", "")}</p>
        <p className="text-xs whitespace-nowrap text-secondary-text">{formatShortDay(match.date)}</p>
      </div>
      <div className="col-span-2 min-w-0 lg:col-span-1">
        <Link href={href ?? `${USER_ROUTES.matchDetails}?id=${match.id}`} className="font-bold text-heading outline-none after:absolute after:inset-0 focus-visible:after:rounded-xl focus-visible:after:outline-3 focus-visible:after:-outline-offset-3 focus-visible:after:outline-[#65a30d]">
          {match.title}
        </Link>
        <p className="truncate text-sm text-secondary-text">
          {match.sport}, {venue?.turfName}, {venue?.area}
        </p>
      </div>
      <div className="col-span-2 col-start-1 max-w-52 lg:col-span-1 lg:col-start-auto">
        <div aria-hidden="true" className="flex h-2.5 gap-[2px]">
          {Array.from({ length: match.capacity }, (_, idx) => (
            <span key={idx} className={`flex-1 rounded-[2px] ${idx < filled ? "bg-[#166534] in-data-[theme=dark]:bg-[#a3e635]" : "bg-border"}`} />
          ))}
        </div>
        <p className="mt-1.5 text-xs text-secondary-text">{open === 0 ? "No places left" : `${open} of ${match.capacity} places left`}</p>
      </div>
      <p className="text-right text-sm font-bold text-heading">{match.fee > 0 ? formatMoney(match.fee) : "Free"}</p>
      <div className="relative z-1 col-span-3 flex flex-wrap items-center gap-2 lg:col-span-1 lg:justify-end">
        <StatusChip status={state} />
        {action}
      </div>
    </li>
  );
}

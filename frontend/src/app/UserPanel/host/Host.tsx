"use client";

import Link from "next/link";
import { useUserData } from "@/app/UserPanel/layout/UserDataProvider";
import { StageHeader } from "@/components/GroundStage/GroundStage";
import FixtureRow from "@/components/PlayerUI/FixtureRow";
import { Block, CHALK_BUTTON, KEY_BUTTON, LINE_BUTTON, PageBody, Rows } from "@/components/PlayerUI/PlayerUI";
import { EmptyState } from "@/components/PanelUI/PanelUI";
import { USER_ROUTES } from "@/constants/routes";
import { formatShortDay } from "@/lib/sports";
import { formatTime, getBookingStatus, hasEnded, hasStarted } from "@/lib/turfPanel";
import { getMatchSpots, venueTitle } from "@/lib/userPanel";

export default function Host() {
  const { me, bookings, matches, spots, venues } = useUserData();
  const ready = bookings
    .filter((item) => !item.matchId && getBookingStatus(item) === "Confirmed" && !hasStarted(item.date, item.startHour))
    .sort((a, b) => Number(b.plansMatch) - Number(a.plansMatch) || a.date.localeCompare(b.date));
  const hosted = matches.filter((match) => match.hostId === me).sort((a, b) => a.date.localeCompare(b.date));
  const next = hosted.filter((match) => match.status === "Open" && !hasEnded(match.date, match.startHour + match.hours));
  const past = hosted.filter((match) => !next.includes(match)).reverse();

  return (
    <>
      <StageHeader shot={{ view: "aerial", sport: "football", hour: 17.6 }} title="Host a match" description="Turn a booked ground into a game, and fill it with players.">
        {ready.length > 0 ? <Link href={`${USER_ROUTES.matchEditor}?booking=${ready[0].id}`} className={KEY_BUTTON}>Create a match</Link> : <Link href={USER_ROUTES.turfs} className={KEY_BUTTON}>Book a ground first</Link>}
        <Link href={USER_ROUTES.wallet} className={CHALK_BUTTON}>Host earnings</Link>
      </StageHeader>
      <PageBody>
        <Block title="Your next matches">
          {next.length === 0 ? (
            <EmptyState title="Nothing planned" text="Create a match from one of your bookings." />
          ) : (
            <Rows>
              {next.map((match) => {
                const { waiting } = getMatchSpots(match, spots);
                const href = `${USER_ROUTES.manageMatch}?id=${match.id}`;
                return <FixtureRow key={match.id} match={match} href={href} action={waiting.length > 0 && <Link href={href} className="rounded-lg bg-[#ff9f43] px-2.5 py-1 text-xs font-bold text-[#3a1d00]">{waiting.length} waiting</Link>} />;
              })}
            </Rows>
          )}
        </Block>
        <Block title="Grounds you can host on" note="Only your own confirmed bookings can become a match.">
          {ready.length === 0 ? (
            <p className="text-sm text-secondary-text">No free bookings. Book a ground and choose to create a match.</p>
          ) : (
            <Rows>
              {ready.map((booking) => (
                <li key={booking.id} className="flex flex-wrap items-center justify-between gap-4 px-5 py-4">
                  <div>
                    <p className="font-bold text-heading">{venueTitle(venues.find((item) => item.id === booking.groundId))}</p>
                    <p className="text-sm text-secondary-text">{formatShortDay(booking.date)}, {formatTime(booking.startHour, booking.hours)}</p>
                  </div>
                  <Link href={`${USER_ROUTES.matchEditor}?booking=${booking.id}`} className={LINE_BUTTON}>Create match<span className="sr-only"> on {formatShortDay(booking.date)}</span></Link>
                </li>
              ))}
            </Rows>
          )}
        </Block>
        {past.length > 0 && <Block title="Played or cancelled"><Rows>{past.map((match) => <FixtureRow key={match.id} match={match} href={`${USER_ROUTES.manageMatch}?id=${match.id}`} />)}</Rows></Block>}
      </PageBody>
    </>
  );
}

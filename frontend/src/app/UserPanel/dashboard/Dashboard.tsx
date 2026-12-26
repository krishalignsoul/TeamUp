"use client";

import Link from "next/link";
import { useUserData } from "@/app/UserPanel/layout/UserDataProvider";
import { StageHeader } from "@/components/GroundStage/GroundStage";
import FixtureRow from "@/components/PlayerUI/FixtureRow";
import { Block, CHALK_BUTTON, KEY_BUTTON, LINK, PageBody, Rows } from "@/components/PlayerUI/PlayerUI";
import { StatusChip } from "@/components/PanelUI/PanelUI";
import { USER_ROUTES } from "@/constants/routes";
import { DEMO_TODAY } from "@/content/TurfPanel/grounds";
import { formatShortDay, getCategoryId } from "@/lib/sports";
import { formatHour, formatMoney, getBookingStatus, hasStarted } from "@/lib/turfPanel";
import { countTeams, getMatchSpots, getRegistrationStatus, getSpotStatus, getTournamentState, hoursUntil } from "@/lib/userPanel";

export default function Dashboard() {
  const { me, profile, venues, bookings, matches, spots, tournaments, registrations, invitations, friends } = useUserData();
  const venueOf = (id: string) => venues.find((item) => item.id === id);
  const mySpots = spots.filter((spot) => spot.memberId === me && spot.status === "Active");
  const ahead = matches.filter((match) => match.status === "Open" && !hasStarted(match.date, match.startHour));

  // Everything with a date, soonest first
  const plans = [
    ...bookings
      .filter((item) => getBookingStatus(item) === "Confirmed" && !hasStarted(item.date, item.startHour))
      .map((item) => ({
        id: item.id, title: item.matchTitle ?? venueOf(item.groundId)?.turfName ?? "", date: item.date, hour: item.startHour, groundId: item.groundId,
        sport: matches.find((match) => match.id === item.matchId)?.sport ?? venueOf(item.groundId)?.sports[0] ?? "", status: item.matchId ? "You host" : "Ground booked",
        href: item.matchId ? `${USER_ROUTES.manageMatch}?id=${item.matchId}` : `${USER_ROUTES.bookingDetails}?id=${item.id}`,
      })),
    ...ahead
      .filter((match) => match.hostId !== me && mySpots.some((spot) => spot.matchId === match.id && spot.approval !== "Declined"))
      .map((match) => ({
        id: match.id, title: match.title, date: match.date, hour: match.startHour, groundId: match.groundId, sport: match.sport,
        status: getSpotStatus(match, mySpots.filter((spot) => spot.matchId === match.id)[0]), href: USER_ROUTES.myMatches,
      })),
    ...registrations
      .filter((item) => item.status === "Active")
      .flatMap((item) => {
        const tournament = tournaments.find((entry) => entry.id === item.tournamentId);
        if (!tournament || tournament.startsOn < DEMO_TODAY) return [];
        return { id: item.id, title: tournament.title, date: tournament.startsOn, hour: 8, groundId: tournament.venueId, sport: tournament.sport, status: getRegistrationStatus(item, tournament), href: USER_ROUTES.myRegistrations };
      }),
  ].sort((a, b) => a.date.localeCompare(b.date) || a.hour - b.hour);

  const tasks = [
    ...ahead
      .filter((match) => match.hostId === me)
      .flatMap((match) => {
        const { waiting } = getMatchSpots(match, spots);
        return waiting.length ? [{ id: match.id, text: `${waiting.length} ${waiting.length === 1 ? "person wants" : "people want"} to join ${match.title}`, link: "Review", href: `${USER_ROUTES.manageMatch}?id=${match.id}` }] : [];
      }),
    ...ahead.flatMap((match) => {
      const due = mySpots.filter((spot) => spot.matchId === match.id && getSpotStatus(match, spot) === "Payment due");
      return due.length ? [{ id: `${match.id}-pay`, text: `Pay ${formatMoney(due.length * match.fee)} to confirm your ${due.length === 1 ? "place" : `${due.length} places`} in ${match.title}`, link: "Pay", href: USER_ROUTES.myMatches }] : [];
    }),
    ...registrations.flatMap((item) => {
      const tournament = tournaments.find((entry) => entry.id === item.tournamentId);
      return tournament && getRegistrationStatus(item, tournament) === "Payment due" ? [{ id: item.id, text: `Pay ${formatMoney(tournament.entryFee)} to confirm ${item.team} in ${tournament.title}`, link: "Pay", href: USER_ROUTES.myRegistrations }] : [];
    }),
    ...bookings
      .filter((item) => item.plansMatch && !item.matchId && getBookingStatus(item) === "Confirmed" && !hasStarted(item.date, item.startHour))
      .map((item) => ({ id: item.id, text: `You planned a match for ${formatShortDay(item.date)} but have not posted it`, link: "Decide", href: `${USER_ROUTES.bookingDetails}?id=${item.id}` })),
    ...(invitations.some((item) => item.direction === "Received" && item.status === "Pending") ? [{ id: "invites", text: "Friends invited you to play", link: "Answer", href: USER_ROUTES.invitations }] : []),
    ...(Object.values(friends).includes("Received") ? [{ id: "friends", text: "You have a new friend request", link: "Answer", href: USER_ROUTES.friends }] : []),
  ];

  const nearby = ahead
    .filter((match) => match.hostId !== me && match.visibility !== "Invited players" && getMatchSpots(match, spots).open > 0)
    .sort((a, b) => Number(venueOf(b.groundId)?.area === profile.area) - Number(venueOf(a.groundId)?.area === profile.area) || a.date.localeCompare(b.date) || a.startHour - b.startHour)
    .slice(0, 4);
  const cups = tournaments.filter((item) => item.startsOn > DEMO_TODAY).slice(0, 4);

  const next = plans[0];
  const nextMatch = matches.find((match) => match.title === next?.title && match.date === next.date);
  const left = next ? hoursUntil(next.date, next.hour) : 0;

  return (
    <>
      <StageHeader
        size="tall"
        shot={{ view: "aerial", sport: getCategoryId(next?.sport ?? "Football"), hour: next?.hour ?? 14 }}
        above={next ? `Your next game ${left < 24 ? `starts in ${left} ${left === 1 ? "hour" : "hours"}` : `is on ${formatShortDay(next.date)}`}` : undefined}
        title={next ? next.title : "Your next game starts here"}
        description={
          next ? (
            <>
              {formatHour(next.hour)}, {venueOf(next.groundId)?.turfName}
              {nextMatch && <><br />{getMatchSpots(nextMatch, spots).confirmed.length} of {nextMatch.capacity} places confirmed</>}
            </>
          ) : (
            "Book a ground, or join a match someone else is hosting."
          )
        }
      >
        {next && <Link href={next.href} className={KEY_BUTTON}>Open</Link>}
        <Link href={USER_ROUTES.turfs} className={next ? CHALK_BUTTON : KEY_BUTTON}>Book a ground</Link>
      </StageHeader>

      <PageBody>
        <div className="grid gap-10 lg:grid-cols-[1.15fr_1fr]">
          <Block title="Waiting for you">
            {tasks.length === 0 ? (
              <p className="text-sm text-secondary-text">Nothing right now. Enjoy your game.</p>
            ) : (
              <Rows>
                {tasks.map((task) => (
                  <li key={task.id} className="flex items-center justify-between gap-4 px-4 py-3.5 sm:px-5">
                    <p className="text-[0.9375rem] text-heading">{task.text}</p>
                    <Link href={task.href} className={`${LINK} shrink-0`}>{task.link}</Link>
                  </li>
                ))}
              </Rows>
            )}
          </Block>

          <Block title="Coming up" action={<Link href={USER_ROUTES.myBookings} className={LINK}>My bookings</Link>}>
            {plans.length === 0 ? (
              <p className="text-sm text-secondary-text">No bookings, matches or tournaments yet.</p>
            ) : (
              <ol className="relative space-y-4 border-l-2 border-[#65a30d] pl-5">
                {plans.slice(0, 6).map((plan) => (
                  <li key={plan.id} className="relative before:absolute before:top-1.5 before:-left-[26px] before:size-2.5 before:rounded-full before:bg-[#65a30d] before:ring-4 before:ring-background">
                    <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-1">
                      <div className="min-w-0">
                        <Link href={plan.href} className="font-bold text-heading hover:underline">{plan.title}</Link>
                        <p className="text-sm text-secondary-text">{formatShortDay(plan.date)}, {formatHour(plan.hour)}</p>
                      </div>
                      <StatusChip status={plan.status} />
                    </div>
                  </li>
                ))}
              </ol>
            )}
          </Block>
        </div>

        <Block title="Matches near you" note={`Closest to ${profile.area} first`} action={<Link href={USER_ROUTES.matches} className={LINK}>All matches</Link>}>
          {nearby.length === 0 ? <p className="text-sm text-secondary-text">No open matches right now.</p> : <Rows>{nearby.map((match) => <FixtureRow key={match.id} match={match} />)}</Rows>}
        </Block>

        <Block title="Tournaments to enter" action={<Link href={USER_ROUTES.tournaments} className={LINK}>All tournaments</Link>}>
          <Rows>
            {cups.map((item) => {
              const entered = registrations.some((entry) => entry.tournamentId === item.id && entry.status === "Active");
              return (
                <li key={item.id} className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 px-4 py-4 sm:px-5">
                  <div className="min-w-0 flex-1 basis-60">
                    <Link href={`${USER_ROUTES.tournamentDetails}?id=${item.id}`} className="font-bold text-heading hover:underline">{item.title}</Link>
                    <p className="text-sm text-secondary-text">{item.sport}, {venueOf(item.venueId)?.area}, from {formatShortDay(item.startsOn)}</p>
                  </div>
                  <p className="text-sm font-bold text-heading">{item.entryFee ? `${formatMoney(item.entryFee)} a team` : "Free entry"}</p>
                  <StatusChip status={entered ? "Entered" : getTournamentState(item, countTeams(item, registrations))} />
                </li>
              );
            })}
          </Rows>
        </Block>
      </PageBody>
    </>
  );
}

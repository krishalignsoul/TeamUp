"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useUserData } from "@/app/UserPanel/layout/UserDataProvider";
import { StageHeader } from "@/components/GroundStage/GroundStage";
import { getStagePlaces, OPEN_PLACE } from "@/components/PlayerUI/matchPlaces";
import { Block, CHALK_BUTTON, Disc, KEY_BUTTON, NotFound, PageBody } from "@/components/PlayerUI/PlayerUI";
import { DetailList, StatusChip } from "@/components/PanelUI/PanelUI";
import { USER_ROUTES } from "@/constants/routes";
import { matchRules } from "@/content/UserPanel/matches";
import { getCategoryId } from "@/lib/sports";
import { formatDay, formatMoney, formatTime } from "@/lib/turfPanel";
import { getInitials, getMatchSpots, getMatchState, venueTitle } from "@/lib/userPanel";

export default function MatchDetails() {
  const id = useSearchParams().get("id");
  const router = useRouter();
  const { me, matches, spots, venues, interested, setInterested, notify } = useUserData();
  const match = matches.find((item) => item.id === id);
  if (!match) return <NotFound what="Match" href={USER_ROUTES.matches} label="All matches" />;

  const venue = venues.find((item) => item.id === match.groundId);
  const { all, confirmed, unpaid, open } = getMatchSpots(match, spots);
  const state = getMatchState(match, open);
  const isHost = match.hostId === me;
  const canJoin = !isHost && (state === "Open" || state === "Almost full");
  const hasPlace = all.some((spot) => spot.memberId === me && spot.status === "Active" && spot.approval !== "Declined");
  const isInterested = interested.includes(match.id);
  const joinHref = `${USER_ROUTES.joinMatch}?id=${match.id}`;
  const host = all.find((spot) => spot.memberId === match.hostId && !spot.isGuest)?.name;

  const handleInterested = () => {
    setInterested((prev) => (isInterested ? prev.filter((item) => item !== match.id) : [...prev, match.id]));
    notify(isInterested ? "Removed from your interested list." : "Saved to your interested list. This does not hold a place.");
  };

  return (
    <>
      <StageHeader
        size="tall"
        shot={{ view: "board", sport: getCategoryId(match.sport), hour: match.startHour + 0.5, places: getStagePlaces(match, spots, me) }}
        onPick={(placeId) => { if (canJoin && placeId.startsWith(OPEN_PLACE)) router.push(joinHref); }}
        above={<Link href={isHost ? USER_ROUTES.host : USER_ROUTES.matches}>← {isHost ? "Matches you host" : "All matches"}</Link>}
        title={match.title}
        description={<>{formatDay(match.date)}<br />{formatTime(match.startHour, match.hours)}<br />{open === 0 ? "No places left" : `${open} of ${match.capacity} places left`}</>}
      >
        {isHost && <Link href={`${USER_ROUTES.manageMatch}?id=${match.id}`} className={KEY_BUTTON}>Manage my match</Link>}
        {canJoin && <Link href={joinHref} className={KEY_BUTTON}>{hasPlace ? "Request more places" : "Request to join"}</Link>}
        {!isHost && state !== "Cancelled" && state !== "Completed" && (
          <button type="button" aria-pressed={isInterested} onClick={handleInterested} className={CHALK_BUTTON}>{isInterested ? "Interested ✓" : "Interested"}</button>
        )}
      </StageHeader>
      <PageBody>
        <div className="grid gap-10 lg:grid-cols-[1fr_1.1fr]">
          <Block title="About the match" action={<StatusChip status={state} />}>
            <p className="mb-5 max-w-[60ch] text-base text-body-text">{match.description}</p>
            <DetailList
              items={[
                { label: "Sport", value: match.sport },
                { label: "Ground", value: venue ? <Link href={`${USER_ROUTES.turfDetails}?id=${venue.id}`} className="text-(--accent) hover:underline">{venueTitle(venue)}</Link> : "" },
                { label: "Hosted by", value: host },
                { label: "Fee for each player", value: match.fee ? formatMoney(match.fee) : "Free" },
                { label: "Give up a paid place", value: `${matchRules.refundPercent}% back until ${matchRules.cutoffHours} hours before` },
              ]}
            />
            {hasPlace && <p className="mt-4 text-sm"><Link href={USER_ROUTES.myMatches} className="font-semibold text-(--accent) hover:underline">See your places in My Matches</Link></p>}
          </Block>
          <Block title="Who is playing" note="The same discs you see on the pitch. Yellow is a guest.">
            <ul className="grid grid-cols-1 gap-x-6 gap-y-3 sm:grid-cols-2">
              {[...confirmed, ...unpaid].map((spot) => (
                <li key={spot.id} className="flex items-center gap-3">
                  <Disc text={getInitials(spot.name)} tone={spot.isGuest ? "yellow" : spot.memberId === me ? "lime" : "white"} />
                  <span className="min-w-0 text-sm">
                    <span className="block truncate font-semibold text-heading">{spot.name}</span>
                    {spot.memberId === match.hostId && !spot.isGuest && <span className="block text-xs text-secondary-text">Host</span>}
                    {spot.payment === "Due" && spot.memberId !== match.hostId && <span className="block text-xs text-secondary-text">Approved, still to pay</span>}
                  </span>
                </li>
              ))}
            </ul>
          </Block>
        </div>
      </PageBody>
    </>
  );
}

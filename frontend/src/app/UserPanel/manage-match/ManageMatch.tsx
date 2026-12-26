"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { useUserData } from "@/app/UserPanel/layout/UserDataProvider";
import { StageHeader } from "@/components/GroundStage/GroundStage";
import { getStagePlaces } from "@/components/PlayerUI/matchPlaces";
import { Block, CHALK_BUTTON, Disc, KEY_BUTTON, LINE_BUTTON, LINK, NotFound, PageBody, Rows, STOP_BUTTON } from "@/components/PlayerUI/PlayerUI";
import { DetailList, EmptyState, Field, Modal, StatusChip, Tabs, TEXTAREA_CLASS } from "@/components/PanelUI/PanelUI";
import { USER_ROUTES } from "@/constants/routes";
import type { Match, MatchSpot } from "@/content/UserPanel/user.types";
import { formatShortDay, getCategoryId } from "@/lib/sports";
import { formatDay, formatMoney, formatTime, hasStarted } from "@/lib/turfPanel";
import { getInitials, getMatchSpots, getMatchState, isConfirmedSpot, isHostSpot } from "@/lib/userPanel";

type ManageTab = "requests" | "players" | "settings";

export default function ManageMatch() {
  const id = useSearchParams().get("id");
  const { me, matches, spots } = useUserData();
  const [tab, setTab] = useState<ManageTab>("requests");
  const match = matches.find((item) => item.id === id && item.hostId === me);
  if (!match) return <NotFound what="Match" href={USER_ROUTES.host} label="Matches you host" />;

  const { confirmed, unpaid, waiting, open } = getMatchSpots(match, spots);
  const isAhead = match.status === "Open" && !hasStarted(match.date, match.startHour);

  return (
    <>
      <StageHeader
        size="tall"
        shot={{ view: "board", sport: getCategoryId(match.sport), hour: match.startHour + 0.5, places: getStagePlaces(match, spots, me, { showWaiting: isAhead }) }}
        above={<Link href={USER_ROUTES.host}>← Matches you host</Link>}
        title={match.title}
        description={<>{formatDay(match.date)}, {formatTime(match.startHour, match.hours)}<br />{confirmed.length} of {match.capacity} confirmed{isAhead && waiting.length ? `, ${waiting.length} waiting in orange` : ""}</>}
      >
        {isAhead && <Link href={`${USER_ROUTES.matchEditor}?match=${match.id}`} className={KEY_BUTTON}>Edit match</Link>}
        {isAhead && <Link href={`${USER_ROUTES.invitations}?event=${match.id}`} className={CHALK_BUTTON}>Invite friends</Link>}
      </StageHeader>
      <PageBody>
        <div className="space-y-6">
          <Tabs
            label="Manage my match"
            active={tab}
            onChange={setTab}
            items={[{ id: "requests", label: `Requests (${isAhead ? waiting.length : 0})` }, { id: "players", label: `Confirmed players (${confirmed.length})` }, { id: "settings", label: "Match settings" }]}
          />
          {tab === "requests" && <Requests match={match} waiting={isAhead ? waiting : []} unpaid={unpaid} open={open} />}
          {tab === "players" && <Players match={match} confirmed={confirmed} canRemove={isAhead} />}
          {tab === "settings" && <Settings match={match} isAhead={isAhead} open={open} />}
        </div>
      </PageBody>
    </>
  );
}

function Requests({ match, waiting, unpaid, open }: { match: Match; waiting: MatchSpot[]; unpaid: MatchSpot[]; open: number }) {
  const { decidePlaces, notify } = useUserData();
  const members = [...new Set(waiting.map((spot) => spot.memberId))];

  const approve = (list: MatchSpot[]) => {
    if (list.length > open) return notify(open === 0 ? "The match is full." : `Only ${open} ${open === 1 ? "place is" : "places are"} left.`);
    decidePlaces(match, list.map((spot) => spot.id), true);
    notify(match.fee ? `${list.map((spot) => spot.name).join(" and ")} approved. They pay next.` : `${list.map((spot) => spot.name).join(" and ")} confirmed.`);
  };

  return (
    <div className="space-y-10">
      {members.length === 0 ? (
        <EmptyState title="No requests waiting" text="New requests to join show up here." />
      ) : (
        <Block title="Waiting for your answer" note={`${open} ${open === 1 ? "place" : "places"} left`}>
          <Rows>
            {members.map((memberId) => {
              const group = waiting.filter((spot) => spot.memberId === memberId);
              return (
                <li key={memberId} className="space-y-3 px-5 py-4">
                  {group.map((spot) => (
                    <div key={spot.id} className="flex flex-wrap items-center gap-x-4 gap-y-2">
                      <Disc text={getInitials(spot.name)} tone="orange" />
                      <p className="min-w-0 flex-1 basis-40 text-sm">
                        <span className="block font-semibold text-heading">{spot.name}</span>
                        <span className="block text-xs text-secondary-text">{spot.isGuest ? `Guest, ${spot.contact}` : `Asked on ${formatShortDay(spot.requestedOn)}`}</span>
                      </p>
                      <button type="button" onClick={() => { decidePlaces(match, [spot.id], false); notify(`${spot.name} declined.`); }} className={LINE_BUTTON}>Decline<span className="sr-only"> {spot.name}</span></button>
                      <button type="button" onClick={() => approve([spot])} className={KEY_BUTTON}>Approve<span className="sr-only"> {spot.name}</span></button>
                    </div>
                  ))}
                  {group.length > 1 && <button type="button" onClick={() => approve(group)} className={LINK}>Approve all {group.length} together</button>}
                </li>
              );
            })}
          </Rows>
        </Block>
      )}
      {unpaid.length > 0 && (
        <Block title="Approved, still to pay" note="Their places are kept for them until they pay.">
          <Rows>
            {unpaid.map((spot) => (
              <li key={spot.id} className="flex items-center gap-4 px-5 py-3">
                <Disc text={getInitials(spot.name)} tone={spot.isGuest ? "yellow" : "white"} />
                <p className="flex-1 text-sm font-semibold text-heading">{spot.name}</p>
                <StatusChip status="Payment due" />
              </li>
            ))}
          </Rows>
        </Block>
      )}
    </div>
  );
}

function Players({ match, confirmed, canRemove }: { match: Match; confirmed: MatchSpot[]; canRemove: boolean }) {
  const { removePlayer, notify } = useUserData();
  const [removing, setRemoving] = useState<MatchSpot | null>(null);

  return (
    <>
      <Rows label="Confirmed players">
        {confirmed.map((spot) => (
          <li key={spot.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 px-5 py-3">
            <Disc text={getInitials(spot.name)} tone={isHostSpot(match, spot) ? "lime" : spot.isGuest ? "yellow" : "white"} />
            <p className="min-w-0 flex-1 basis-40 text-sm">
              <span className="block font-semibold text-heading">{spot.name}</span>
              <span className="block text-xs text-secondary-text">{isHostSpot(match, spot) ? "Host, that is you" : match.fee ? `Paid ${formatMoney(match.fee)}` : "Free entry"}</span>
            </p>
            {canRemove && !isHostSpot(match, spot) && <button type="button" onClick={() => setRemoving(spot)} className={LINK}>Remove<span className="sr-only"> {spot.name}</span></button>}
          </li>
        ))}
      </Rows>
      {removing && (
        <Modal title={`Remove ${removing.name}?`} onClose={() => setRemoving(null)}>
          <p className="text-sm text-body-text">{isConfirmedSpot(match, removing) && match.fee ? `They get a full refund of ${formatMoney(match.fee)}, and your held earnings go down.` : "Their place opens again."} You can approve someone else in their place.</p>
          <div className="mt-5 flex flex-wrap justify-end gap-3">
            <button type="button" onClick={() => setRemoving(null)} className={LINE_BUTTON}>Keep player</button>
            <button type="button" onClick={() => { removePlayer(match, removing); notify(`${removing.name} was removed.`); setRemoving(null); }} className={STOP_BUTTON}>Remove player</button>
          </div>
        </Modal>
      )}
    </>
  );
}

function Settings({ match, isAhead, open }: { match: Match; isAhead: boolean; open: number }) {
  const { spots, cancelMatch, notify } = useUserData();
  const [isCancelling, setIsCancelling] = useState(false);
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");
  const refunded = spots.filter((spot) => spot.matchId === match.id && spot.payment === "Refunded" && spot.refund);
  const paid = spots.filter((spot) => spot.matchId === match.id && spot.status === "Active" && spot.payment === "Paid" && !isHostSpot(match, spot)).length;

  const handleCancel = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!reason.trim()) return setError("Tell your players why.");
    cancelMatch(match, reason.trim());
    notify(paid ? `Match cancelled. ${paid} players are refunded in full.` : "Match cancelled.");
    setIsCancelling(false);
  };

  return (
    <div className="grid gap-10 lg:grid-cols-2">
      <Block title="Details" action={isAhead && <Link href={`${USER_ROUTES.matchEditor}?match=${match.id}`} className={LINE_BUTTON}>Edit</Link>}>
        <DetailList
          items={[
            { label: "Status", value: <StatusChip status={getMatchState(match, open)} /> },
            { label: "Players in total", value: String(match.capacity) },
            { label: "Fee", value: match.fee ? formatMoney(match.fee) : "Free" },
            { label: "Seen by", value: match.visibility },
            { label: "You play", value: match.hostPlays ? "Yes" : "No" },
            { label: "Booking", value: match.bookingId ? <Link href={`${USER_ROUTES.bookingDetails}?id=${match.bookingId}`} className="text-(--accent) hover:underline">{match.bookingId}</Link> : "" },
            ...(match.cancelReason ? [{ label: "Why it was cancelled", value: match.cancelReason }] : []),
          ]}
        />
        {isAhead && <button type="button" onClick={() => setIsCancelling(true)} className={`${STOP_BUTTON} mt-5`}>Cancel match</button>}
      </Block>
      <Block title="Refunds">
        {refunded.length === 0 ? (
          <p className="text-sm text-secondary-text">No refunds for this match.</p>
        ) : (
          <DetailList items={refunded.map((spot) => ({ label: spot.name, value: <span className="inline-flex items-center gap-3">{formatMoney(spot.refund ?? 0)}<StatusChip status="Refunded" /></span> }))} />
        )}
      </Block>
      {isCancelling && (
        <Modal title={`Cancel ${match.title}?`} onClose={() => setIsCancelling(false)}>
          <form onSubmit={handleCancel} noValidate className="space-y-4">
            <ul className="list-disc space-y-1.5 pl-5 text-sm text-body-text">
              {paid > 0 && <li>{paid} paid {paid === 1 ? "player gets" : "players get"} {formatMoney(match.fee)} back each. Your held earnings for this match go to zero.</li>}
              <li>Your ground stays booked. Cancel the booking too if you do not need it.</li>
            </ul>
            <Field label="Message to your players" htmlFor="match-cancel-reason" error={error}>
              <textarea id="match-cancel-reason" value={reason} aria-invalid={Boolean(error)} onChange={(event) => { setReason(event.target.value); setError(""); }} className={TEXTAREA_CLASS} />
            </Field>
            <div className="flex flex-wrap justify-end gap-3">
              <button type="button" onClick={() => setIsCancelling(false)} className={LINE_BUTTON}>Keep match</button>
              <button type="submit" className={STOP_BUTTON}>Cancel match</button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}

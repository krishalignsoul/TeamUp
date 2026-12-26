"use client";

import Link from "next/link";
import { useState } from "react";
import { useUserData } from "@/app/UserPanel/layout/UserDataProvider";
import { StageHeader } from "@/components/GroundStage/GroundStage";
import PaymentForm from "@/components/PlayerUI/PaymentForm";
import { Disc, KEY_BUTTON, LINE_BUTTON, LINK, PageBody, STOP_BUTTON } from "@/components/PlayerUI/PlayerUI";
import { EmptyState, Modal, StatusChip, Tabs } from "@/components/PanelUI/PanelUI";
import { USER_ROUTES } from "@/constants/routes";
import { matchRules } from "@/content/UserPanel/matches";
import type { Match, MatchSpot } from "@/content/UserPanel/user.types";
import { formatShortDay, getCategoryId } from "@/lib/sports";
import { formatHour, formatMoney, hasEnded, hasStarted } from "@/lib/turfPanel";
import { getInitials, getSpotRefund, getSpotStatus } from "@/lib/userPanel";

export default function MyMatches() {
  const { me, matches, spots } = useUserData();
  const [tab, setTab] = useState<"next" | "past">("next");
  const mine = matches
    .filter((match) => match.hostId !== me)
    .map((match) => ({ match, places: spots.filter((spot) => spot.matchId === match.id && spot.memberId === me) }))
    .filter((item) => item.places.length > 0)
    .sort((a, b) => a.match.date.localeCompare(b.match.date));
  const isPast = (match: Match) => match.status === "Cancelled" || hasEnded(match.date, match.startHour + match.hours);
  const next = mine.filter((item) => !isPast(item.match));
  const past = mine.filter((item) => isPast(item.match));
  const shown = tab === "next" ? next : past;

  return (
    <>
      <StageHeader shot={{ view: "stand", sport: getCategoryId(next[0]?.match.sport ?? "Football"), hour: next[0]?.match.startHour ?? 18 }} title="My matches" description="Follow each place from request to kick-off.">
        <Link href={USER_ROUTES.matches} className={KEY_BUTTON}>Join a match</Link>
      </StageHeader>
      <PageBody>
        <div className="space-y-6">
          <Tabs label="My matches" active={tab} onChange={setTab} items={[{ id: "next", label: `Upcoming (${next.length})` }, { id: "past", label: `Past (${past.length})` }]} />
          {shown.length === 0 ? (
            <EmptyState title={tab === "next" ? "No matches yet" : "No past matches"} text="Matches you ask to join show up here. Matches you host are under Host a Match." />
          ) : (
            shown.map(({ match, places }) => <MyMatch key={match.id} match={match} places={places} />)
          )}
        </div>
      </PageBody>
    </>
  );
}

function MyMatch({ match, places }: { match: Match; places: MatchSpot[] }) {
  const { venues, payPlaces, leavePlace, decidePlaces, notify } = useUserData();
  const [isPaying, setIsPaying] = useState(false);
  const [leaving, setLeaving] = useState<MatchSpot | null>(null);
  const venue = venues.find((item) => item.id === match.groundId);
  const isAhead = match.status === "Open" && !hasStarted(match.date, match.startHour);
  const due = places.filter((spot) => getSpotStatus(match, spot) === "Payment due");
  const waiting = places.filter((spot) => getSpotStatus(match, spot) === "Waiting for host");
  const isConfirmed = places.some((spot) => getSpotStatus(match, spot) === "Confirmed");
  const steps = ["Requested", "Approved by host", match.fee ? "Paid" : "Free entry", "Confirmed"];
  const reached = isConfirmed ? 4 : due.length ? 2 : 1;
  const refund = leaving ? getSpotRefund(match, leaving) : 0;

  return (
    <article className="rounded-2xl border border-border bg-card">
      <div className="flex flex-wrap items-start justify-between gap-4 p-5">
        <div>
          <h2 className="text-lg font-bold tracking-tight text-heading"><Link href={`${USER_ROUTES.matchDetails}?id=${match.id}`} className="hover:underline">{match.title}</Link></h2>
          <p className="text-sm text-secondary-text">{formatShortDay(match.date)}, {formatHour(match.startHour)}, {venue?.turfName}, {venue?.area}</p>
        </div>
        <div className="flex flex-wrap gap-3">
          {isAhead && isConfirmed && <a href={match.whatsappUrl} target="_blank" rel="noreferrer" className={LINE_BUTTON}>Open WhatsApp group<span className="sr-only">, opens a new tab</span></a>}
          {isAhead && due.length > 0 && <button type="button" onClick={() => setIsPaying(true)} className={KEY_BUTTON}>Pay {formatMoney(due.length * match.fee)}</button>}
        </div>
      </div>

      {isAhead && places.some((spot) => spot.status === "Active" && spot.approval !== "Declined") && (
        <ol aria-label="Progress" className="mx-5 mb-5 grid grid-cols-4">
          {steps.map((step, idx) => (
            <li key={step} aria-current={idx === reached - 1 ? "step" : undefined} className="relative pt-5 text-xs text-secondary-text">
              <span aria-hidden="true" className={`absolute top-1.5 right-0 left-0 h-[3px] ${idx < reached ? "bg-[#65a30d]" : "bg-border"}`} />
              <span aria-hidden="true" className={`absolute top-0 left-0 size-4 rounded-full border-[3px] ${idx < reached ? "border-[#65a30d] bg-[#a3e635]" : "border-border bg-card"}`} />
              <span className={idx < reached ? "font-semibold text-heading" : ""}>{step}</span>
            </li>
          ))}
        </ol>
      )}

      <ul className="divide-y divide-border border-t border-border">
        {places.map((spot) => {
          const status = getSpotStatus(match, spot);
          return (
            <li key={spot.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 px-5 py-3">
              <Disc text={getInitials(spot.name)} tone={spot.isGuest ? "yellow" : "lime"} />
              <p className="min-w-0 flex-1 basis-32 text-sm">
                <span className="block font-semibold text-heading">{spot.isGuest ? spot.name : "You"}</span>
                <span className="block text-xs text-secondary-text">
                  {spot.isGuest ? "Your guest" : "Your place"}
                  {spot.refund ? `, ${formatMoney(spot.refund)} refunded in coins` : ""}
                </span>
              </p>
              <StatusChip status={status} />
              {isAhead && spot.status === "Active" && spot.approval !== "Declined" && (
                <button type="button" onClick={() => setLeaving(spot)} className={LINK}>{status === "Confirmed" ? "Give up place" : "Take back"}<span className="sr-only"> for {spot.name}</span></button>
              )}
            </li>
          );
        })}
      </ul>
      {isAhead && waiting.length > 0 && (
        <p className="flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-dashed border-border px-5 py-3 text-xs text-secondary-text">
          Demo only: there is no real host to answer you.
          <button type="button" onClick={() => { decidePlaces(match, waiting.map((spot) => spot.id), true); notify(match.fee ? "The host approved you. Pay to confirm." : "The host approved you. You are in."); }} className={LINK}>Approve as the host</button>
        </p>
      )}

      {isPaying && (
        <Modal title={`Pay for ${due.length === 1 ? "1 place" : `${due.length} places`}`} onClose={() => setIsPaying(false)}>
          <p className="mb-4 text-sm text-body-text">{match.title}: {due.map((spot) => spot.name).join(", ")}</p>
          <PaymentForm
            amount={due.length * match.fee}
            label="Pay"
            onPaid={(method) => {
              payPlaces(match, due.map((spot) => spot.id), method);
              notify("Paid. You are confirmed, and the WhatsApp group is open to you.");
              setIsPaying(false);
            }}
          />
        </Modal>
      )}
      {leaving && (
        <Modal title={leaving.isGuest ? `Give up ${leaving.name}'s place?` : "Give up your place?"} onClose={() => setLeaving(null)}>
          <p className="text-sm text-body-text">
            {leaving.payment === "Paid"
              ? refund > 0
                ? `You get ${formatMoney(refund)} of ${formatMoney(match.fee)} back in coins (${matchRules.refundPercent}%).`
                : `The match starts in less than ${matchRules.cutoffHours} hours, so there is no refund.`
              : "You have not paid for this place, so nothing is charged."}{" "}
            Other places you asked for stay as they are.
          </p>
          <div className="mt-5 flex flex-wrap justify-end gap-3">
            <button type="button" onClick={() => setLeaving(null)} className={LINE_BUTTON}>Keep it</button>
            <button type="button" onClick={() => { leavePlace(match, leaving); notify(refund > 0 ? `Place given up. ${refund} coins are in your wallet.` : "Place given up."); setLeaving(null); }} className={STOP_BUTTON}>Give up place</button>
          </div>
        </Modal>
      )}
    </article>
  );
}

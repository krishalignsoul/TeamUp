"use client";

import Link from "next/link";
import { useState } from "react";
import { useUserData } from "@/app/UserPanel/layout/UserDataProvider";
import { StageHeader } from "@/components/GroundStage/GroundStage";
import PaymentForm from "@/components/PlayerUI/PaymentForm";
import { KEY_BUTTON, LINE_BUTTON, LINK, PageBody, STOP_BUTTON } from "@/components/PlayerUI/PlayerUI";
import SquadForm from "@/components/PlayerUI/SquadForm";
import { DetailList, EmptyState, Modal, StatusChip } from "@/components/PanelUI/PanelUI";
import { USER_ROUTES } from "@/constants/routes";
import { DEMO_TODAY } from "@/content/TurfPanel/grounds";
import type { PlayerTournament, Registration } from "@/content/UserPanel/user.types";
import { formatShortDay, getCategoryId } from "@/lib/sports";
import { formatDate, formatMoney } from "@/lib/turfPanel";
import { getRegistrationStatus } from "@/lib/userPanel";

export default function MyRegistrations() {
  const { registrations, tournaments } = useUserData();
  const entries = registrations.flatMap((registration) => {
    const tournament = tournaments.find((item) => item.id === registration.tournamentId);
    return tournament ? [{ registration, tournament }] : [];
  });
  const next = entries.find((item) => item.registration.status === "Active");

  return (
    <>
      <StageHeader
        shot={{ view: "cup", sport: getCategoryId(next?.tournament.sport ?? "Football"), hour: 20, cup: next ? { title: next.tournament.title, plate: next.registration.team.toUpperCase() } : { title: "TeamUp Cup", plate: "YOUR TEAM" } }}
        title="My registrations"
        description="Your teams, their approval and what is left to pay."
      >
        <Link href={USER_ROUTES.tournaments} className={KEY_BUTTON}>Find a tournament</Link>
      </StageHeader>
      <PageBody>
        {entries.length === 0 ? (
          <EmptyState title="No registrations yet" text="Enter a team in a tournament to follow it here." />
        ) : (
          entries.map((item) => <Entry key={item.registration.id} {...item} />)
        )}
      </PageBody>
    </>
  );
}

function Entry({ registration, tournament }: { registration: Registration; tournament: PlayerTournament }) {
  const { venues, updateRegistration, payRegistration, cancelRegistration, notify } = useUserData();
  const [dialog, setDialog] = useState<"pay" | "squad" | "withdraw" | null>(null);
  const status = getRegistrationStatus(registration, tournament);
  const isActive = registration.status === "Active" && registration.approval !== "Declined";
  const canChange = isActive && tournament.registrationCloses >= DEMO_TODAY;
  const canWithdraw = isActive && tournament.startsOn > DEMO_TODAY;
  const isPaid = registration.payment === "Paid" && tournament.entryFee > 0;
  const refund = isPaid && canChange ? tournament.entryFee : 0;

  return (
    <article className="overflow-hidden rounded-2xl border border-border bg-card">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border p-5">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-heading">{registration.team}</h2>
          <p className="text-sm text-secondary-text">
            <Link href={`${USER_ROUTES.tournamentDetails}?id=${tournament.id}`} className="font-semibold text-(--accent) hover:underline">{tournament.title}</Link>, {formatShortDay(tournament.startsOn)}, {venues.find((item) => item.id === tournament.venueId)?.turfName}
          </p>
        </div>
        <StatusChip status={status} />
      </div>
      <div className="grid gap-8 p-5 lg:grid-cols-[1fr_1fr_1fr]">
        <div>
          <h3 className="mb-2 text-sm font-bold text-heading">Squad</h3>
          <ol className="columns-2 gap-6 text-sm text-body-text">
            {registration.players.map((name, idx) => <li key={name} className="py-0.5"><span className="mr-2 inline-block w-4 text-right text-secondary-text tabular-nums">{idx + 1}</span>{name}</li>)}
          </ol>
        </div>
        <div>
          <h3 className="mb-2 text-sm font-bold text-heading">Fee</h3>
          <DetailList
            items={[
              { label: "Entry fee", value: tournament.entryFee ? formatMoney(tournament.entryFee) : "Free" },
              { label: "Payment", value: tournament.entryFee === 0 ? "Not needed" : registration.payment === "Refunded" ? `${formatMoney(registration.refund ?? 0)} refunded in coins` : registration.payment === "Paid" ? "Paid" : registration.approval === "Approved" ? "Due now" : "After approval" },
              { label: "Changes until", value: formatDate(tournament.registrationCloses) },
            ]}
          />
        </div>
        <div>
          <h3 className="mb-2 text-sm font-bold text-heading">What happened</h3>
          <ol className="space-y-2 border-l-2 border-[#65a30d] pl-4 text-sm">
            {registration.history.map((item, idx) => <li key={idx}><span className="block font-medium text-heading">{item.text}</span><span className="text-xs text-secondary-text">{formatDate(item.on)}</span></li>)}
          </ol>
        </div>
      </div>
      {isActive && (
        <div className="flex flex-wrap items-center gap-3 border-t border-border p-5">
          {status === "Payment due" && <button type="button" onClick={() => setDialog("pay")} className={KEY_BUTTON}>Pay {formatMoney(tournament.entryFee)}</button>}
          {canChange && <button type="button" onClick={() => setDialog("squad")} className={LINE_BUTTON}>Change squad</button>}
          {canWithdraw && <button type="button" onClick={() => setDialog("withdraw")} className={STOP_BUTTON}>Withdraw team</button>}
          {registration.approval === "Pending" && (
            <p className="text-xs text-secondary-text">
              Demo only: there is no real organizer.{" "}
              <button
                type="button"
                onClick={() => {
                  updateRegistration(registration.id, { approval: "Approved", payment: tournament.entryFee ? "Pending" : "Not due" }, "Approved by the organizer");
                  notify(tournament.entryFee ? "The organizer approved your team. Pay to confirm." : "Your team is confirmed.");
                }}
                className={LINK}
              >
                Approve as the organizer
              </button>
            </p>
          )}
        </div>
      )}

      {dialog === "pay" && (
        <Modal title={`Pay for ${registration.team}`} onClose={() => setDialog(null)}>
          <PaymentForm amount={tournament.entryFee} label="Pay" onPaid={(method) => { payRegistration(registration, tournament, method); notify(`${registration.team} is confirmed.`); setDialog(null); }} />
        </Modal>
      )}
      {dialog === "squad" && (
        <Modal title="Change squad" onClose={() => setDialog(null)}>
          <SquadForm tournament={tournament} start={registration} submitLabel="Save squad" onSubmit={(squad) => { updateRegistration(registration.id, squad, "Squad changed"); notify("Squad saved."); setDialog(null); }} />
        </Modal>
      )}
      {dialog === "withdraw" && (
        <Modal title={`Withdraw ${registration.team}?`} onClose={() => setDialog(null)}>
          <p className="text-sm text-body-text">
            {isPaid ? (refund ? `You get the full ${formatMoney(refund)} back in coins.` : "Registration has closed, so the entry fee is not refunded.") : "You have not paid, so nothing is charged."} Your place goes to another team.
          </p>
          <div className="mt-5 flex flex-wrap justify-end gap-3">
            <button type="button" onClick={() => setDialog(null)} className={LINE_BUTTON}>Keep my team in</button>
            <button type="button" onClick={() => { cancelRegistration(registration, tournament); notify(refund ? `${registration.team} withdrew. ${refund.toLocaleString("en-IN")} coins are in your wallet.` : `${registration.team} withdrew.`); setDialog(null); }} className={STOP_BUTTON}>Withdraw team</button>
          </div>
        </Modal>
      )}
    </article>
  );
}

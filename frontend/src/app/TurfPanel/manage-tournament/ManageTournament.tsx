"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import {
  DANGER_BUTTON,
  DataTable,
  DetailList,
  EmptyState,
  Field,
  INPUT_CLASS,
  Modal,
  Notice,
  PageHeader,
  Panel,
  PRIMARY_BUTTON,
  SECONDARY_BUTTON,
  StatCard,
  StatusChip,
  Tabs,
  TEXT_LINK,
  TEXTAREA_CLASS,
} from "@/components/PanelUI/PanelUI";
import { TURF_ROUTES } from "@/constants/routes";
import { DEMO_TODAY } from "@/content/TurfPanel/grounds";
import type { Entrant, Inquiry, Tournament } from "@/content/TurfPanel/turf.types";
import { formatDate, formatMoney, isConfirmedEntrant } from "@/lib/turfPanel";
import { useTurfData } from "@/app/TurfPanel/layout/TurfDataProvider";

type ManageTab = "entrants" | "inquiries" | "results";

const MANAGE_TABS: { id: ManageTab; label: string }[] = [
  { id: "entrants", label: "Entrants" },
  { id: "inquiries", label: "Inquiries" },
  { id: "results", label: "Results" },
];

export default function ManageTournament() {
  const searchParams = useSearchParams();
  const { tournaments } = useTurfData();
  const tournament = tournaments.find((item) => item.id === searchParams.get("id"));

  if (!tournament || tournament.status === "Draft") {
    return (
      <EmptyState title="Tournament not found" text="Open a published tournament from the list to manage it.">
        <Link href={TURF_ROUTES.myTournaments} className={SECONDARY_BUTTON}>My Tournaments</Link>
      </EmptyState>
    );
  }

  const tab = MANAGE_TABS.find((item) => item.id === searchParams.get("tab"))?.id ?? "entrants";
  return <ManageView key={`${tournament.id}-${tab}`} tournament={tournament} initialTab={tab} />;
}

function ManageView({ tournament, initialTab }: { tournament: Tournament; initialTab: ManageTab }) {
  const { entrants, inquiries } = useTurfData();
  const [tab, setTab] = useState<ManageTab>(initialTab);
  const [cancelling, setCancelling] = useState(false);
  const entries = entrants.filter((item) => item.tournamentId === tournament.id);
  const confirmed = entries.filter((item) => isConfirmedEntrant(item, tournament.entryFee)).length;
  const paid = entries.filter((item) => item.payment === "Paid").length;
  const refunding = entries.filter((item) => item.payment === "Refund started").length;
  const canCancel = tournament.status === "Published" && tournament.endsOn >= DEMO_TODAY;

  return (
    <div className="space-y-4">
      <Link href={TURF_ROUTES.myTournaments} className={TEXT_LINK}>← My Tournaments</Link>
      <PageHeader title={tournament.title} description={`${tournament.sport}, ${formatDate(tournament.startsOn)}${tournament.endsOn === tournament.startsOn ? "" : ` to ${formatDate(tournament.endsOn)}`}`}>
        <StatusChip status={tournament.status} />
        {canCancel && <Link href={`${TURF_ROUTES.tournamentEditor}?id=${tournament.id}`} className={SECONDARY_BUTTON}>Edit</Link>}
        {canCancel && <button type="button" onClick={() => setCancelling(true)} className={DANGER_BUTTON}>Cancel tournament</button>}
      </PageHeader>

      {tournament.status === "Cancelled" && (
        <Notice tone="warning">
          <p className="font-semibold">You cancelled this tournament</p>
          <p className="mt-1">{tournament.cancelReason}</p>
        </Notice>
      )}

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Confirmed entries" value={`${confirmed} of ${tournament.capacity}`} note="Approved and paid" />
        <StatCard label="Waiting for approval" value={String(entries.filter((item) => item.approval === "Pending").length)} note={tournament.approvalRequired ? "You approve each entry" : "Entries are approved automatically"} />
        {tournament.status === "Cancelled" ? (
          <StatCard label="Refunds started" value={formatMoney(refunding * tournament.entryFee)} note={`${refunding} paid ${refunding === 1 ? "entry" : "entries"}`} />
        ) : (
          <StatCard label="Entry fees received" value={formatMoney(paid * tournament.entryFee)} note="Before TeamUp commission" />
        )}
      </div>

      <Tabs label="Tournament sections" items={MANAGE_TABS} active={tab} onChange={setTab} />

      {tab === "entrants" && <Entrants tournament={tournament} entries={entries} />}
      {tab === "inquiries" && <Inquiries inquiries={inquiries.filter((item) => item.tournamentId === tournament.id)} />}
      {tab === "results" && <Results tournament={tournament} entries={entries} />}

      {cancelling && <CancelTournament tournament={tournament} paid={paid} onClose={() => setCancelling(false)} />}
    </div>
  );
}

function Entrants({ tournament, entries }: { tournament: Tournament; entries: Entrant[] }) {
  const { setEntrants, notify } = useTurfData();
  const [declining, setDeclining] = useState<Entrant | null>(null);
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");
  const approved = entries.filter((item) => item.approval === "Approved").length;
  const canDecide = tournament.status === "Published" && tournament.endsOn >= DEMO_TODAY;

  const approve = (entrant: Entrant) => {
    if (approved >= tournament.capacity) {
      notify("All places are taken. Add places in the editor first.");
      return;
    }
    setEntrants((prev) =>
      prev.map((item) => (item.id === entrant.id ? { ...item, approval: "Approved", payment: tournament.entryFee ? "Pending" : "Not due" } : item)),
    );
    notify(tournament.entryFee ? `${entrant.team} approved. The place is confirmed once they pay.` : `${entrant.team} is confirmed.`);
  };

  return (
    <Panel title="Entrants" note={`${approved} of ${tournament.capacity} places approved`}>
      {entries.length === 0 ? (
        <EmptyState title="No entries yet" text="Teams appear here after they register." />
      ) : (
        <DataTable label="Entrants" columns={["Team", "Captain", "Players", "Registered", "Approval", "Payment", "Decision"]}>
          {entries.map((item) => (
            <tr key={item.id}>
              <td className="font-semibold text-heading">{item.team}</td>
              <td>
                <span className="block">{item.captain}</span>
                <span className="text-xs text-secondary-text">{item.contact}</span>
              </td>
              <td>{item.players}</td>
              <td className="whitespace-nowrap">{formatDate(item.submittedOn)}</td>
              <td>
                <StatusChip status={item.approval} />
                {item.declineReason && <span className="mt-1 block text-xs text-secondary-text">{item.declineReason}</span>}
              </td>
              <td><StatusChip status={item.payment} /></td>
              <td className="whitespace-nowrap">
                {item.approval === "Pending" && canDecide ? (
                  <span className="flex gap-2">
                    <button type="button" aria-label={`Approve ${item.team}`} onClick={() => approve(item)} className={SECONDARY_BUTTON}>Approve</button>
                    <button type="button" aria-label={`Decline ${item.team}`} onClick={() => { setDeclining(item); setReason(""); setError(""); }} className={DANGER_BUTTON}>Decline</button>
                  </span>
                ) : (
                  <span className="text-xs text-secondary-text">{item.approval === "Pending" ? "Closed" : "Done"}</span>
                )}
              </td>
            </tr>
          ))}
        </DataTable>
      )}

      {declining && (
        <Modal title={`Decline ${declining.team}?`} onClose={() => setDeclining(null)}>
          <form
            noValidate
            className="space-y-4"
            onSubmit={(event) => {
              event.preventDefault();
              if (!reason.trim()) return setError("Enter a reason for the team.");
              setEntrants((prev) => prev.map((item) => (item.id === declining.id ? { ...item, approval: "Declined", declineReason: reason.trim() } : item)));
              notify(`${declining.team} was declined.`);
              setDeclining(null);
            }}
          >
            <Field label="Reason" htmlFor="decline-reason" error={error}>
              <textarea id="decline-reason" value={reason} aria-invalid={Boolean(error)} onChange={(event) => { setReason(event.target.value); setError(""); }} className={TEXTAREA_CLASS} />
            </Field>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setDeclining(null)} className={SECONDARY_BUTTON}>Keep entry</button>
              <button type="submit" className={DANGER_BUTTON}>Decline entry</button>
            </div>
          </form>
        </Modal>
      )}
    </Panel>
  );
}

function Inquiries({ inquiries }: { inquiries: Inquiry[] }) {
  if (inquiries.length === 0) {
    return <EmptyState title="No questions yet" text="Questions from players about this event appear here." />;
  }
  return (
    <div className="grid items-start gap-4 lg:grid-cols-2">
      {inquiries.map((inquiry) => <InquiryCard key={inquiry.id} inquiry={inquiry} />)}
    </div>
  );
}

function InquiryCard({ inquiry }: { inquiry: Inquiry }) {
  const { setInquiries, notify } = useTurfData();
  const [reply, setReply] = useState("");
  const answered = inquiry.messages.at(-1)?.author === "You";

  return (
    <Panel title={inquiry.subject} note={`From ${inquiry.name}`} action={<StatusChip status={answered ? "Answered" : "Pending"} />}>
      <ul className="space-y-3">
        {inquiry.messages.map((message, index) => (
          <li key={index} className={`rounded-xl border border-border p-3 text-sm ${message.author === "You" ? "ml-6 bg-card-hover" : "mr-6 bg-background"}`}>
            <p className="text-body-text">{message.text}</p>
            <p className="mt-1 text-xs text-secondary-text">{message.author}, {formatDate(message.sentOn)}</p>
          </li>
        ))}
      </ul>
      <form
        className="mt-4 space-y-3"
        onSubmit={(event) => {
          event.preventDefault();
          if (!reply.trim()) return;
          setInquiries((prev) =>
            prev.map((item) =>
              item.id === inquiry.id ? { ...item, messages: [...item.messages, { author: "You", text: reply.trim(), sentOn: DEMO_TODAY }] } : item,
            ),
          );
          setReply("");
          notify(`Reply added for ${inquiry.name}.`);
        }}
      >
        <Field label="Your reply" htmlFor={`reply-${inquiry.id}`}>
          <textarea id={`reply-${inquiry.id}`} value={reply} onChange={(event) => setReply(event.target.value)} className={TEXTAREA_CLASS} />
        </Field>
        <div className="flex justify-end">
          <button type="submit" disabled={!reply.trim()} className={PRIMARY_BUTTON}>Send reply</button>
        </div>
      </form>
    </Panel>
  );
}

function Results({ tournament, entries }: { tournament: Tournament; entries: Entrant[] }) {
  const { setTournaments, notify } = useTurfData();
  const [form, setForm] = useState({ winner: "", runnerUp: "", notes: "" });
  const [error, setError] = useState("");
  const teams = entries.filter((item) => isConfirmedEntrant(item, tournament.entryFee)).map((item) => item.team);

  if (tournament.result) {
    return (
      <Panel title="Result">
        <DetailList
          items={[
            { label: "Winner", value: tournament.result.winner },
            { label: "Runner-up", value: tournament.result.runnerUp },
            ...(tournament.result.notes ? [{ label: "Notes", value: tournament.result.notes }] : []),
          ]}
        />
      </Panel>
    );
  }
  if (tournament.status === "Cancelled") {
    return <EmptyState title="No result" text="This tournament was cancelled." />;
  }
  if (tournament.endsOn >= DEMO_TODAY) {
    return <EmptyState title="The event has not finished" text={`You can post the result after ${formatDate(tournament.endsOn)}.`} />;
  }

  const teamSelect = (key: "winner" | "runnerUp", label: string) => (
    <Field label={label} htmlFor={`result-${key}`}>
      <select id={`result-${key}`} value={form[key]} onChange={(event) => { setForm((prev) => ({ ...prev, [key]: event.target.value })); setError(""); }} className={INPUT_CLASS}>
        <option value="">Choose a team</option>
        {teams.map((team) => <option key={team}>{team}</option>)}
      </select>
    </Field>
  );

  return (
    <Panel title="Post the result" note="Everyone can see it on the public tournament page.">
      <form
        noValidate
        className="grid gap-4 sm:grid-cols-2"
        onSubmit={(event) => {
          event.preventDefault();
          if (!form.winner || !form.runnerUp) return setError("Choose the winner and the runner-up.");
          if (form.winner === form.runnerUp) return setError("The winner and runner-up must be different teams.");
          setTournaments((prev) => prev.map((item) => (item.id === tournament.id ? { ...item, status: "Completed", result: { ...form, notes: form.notes.trim() } } : item)));
          notify(`Result posted for ${tournament.title}.`);
        }}
      >
        {teamSelect("winner", "Winner")}
        {teamSelect("runnerUp", "Runner-up")}
        <Field label="Notes (optional)" htmlFor="result-notes" className="sm:col-span-2">
          <textarea id="result-notes" value={form.notes} onChange={(event) => setForm((prev) => ({ ...prev, notes: event.target.value }))} className={TEXTAREA_CLASS} />
        </Field>
        {error && <div role="alert" className="sm:col-span-2"><Notice tone="error">{error}</Notice></div>}
        <div className="flex justify-end sm:col-span-2">
          <button type="submit" className={PRIMARY_BUTTON}>Post result</button>
        </div>
      </form>
    </Panel>
  );
}

function CancelTournament({ tournament, paid, onClose }: { tournament: Tournament; paid: number; onClose: () => void }) {
  const { cancelTournament, notify } = useTurfData();
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");

  return (
    <Modal title={`Cancel ${tournament.title}?`} onClose={onClose}>
      <form
        noValidate
        className="space-y-4"
        onSubmit={(event) => {
          event.preventDefault();
          if (!reason.trim()) return setError("Enter a reason for the teams.");
          cancelTournament(tournament.id, reason.trim());
          notify(paid ? `Tournament cancelled. ${paid} ${paid === 1 ? "refund" : "refunds"} started.` : "Tournament cancelled.");
          onClose();
        }}
      >
        <ul className="list-disc space-y-1.5 pl-5 text-sm text-body-text">
          <li>{paid ? `${paid} paid ${paid === 1 ? "team gets" : "teams get"} a full refund, ${formatMoney(paid * tournament.entryFee)} in total.` : "No team has paid yet, so there is nothing to refund."}</li>
          <li>Your ground bookings stay in place. Cancel them in Bookings to free the slots.</li>
          <li>You cannot undo this.</li>
        </ul>
        <Field label="Reason" htmlFor="event-cancel-reason" error={error}>
          <textarea id="event-cancel-reason" value={reason} aria-invalid={Boolean(error)} onChange={(event) => { setReason(event.target.value); setError(""); }} className={TEXTAREA_CLASS} />
        </Field>
        <div className="flex justify-end gap-2">
          <button type="button" onClick={onClose} className={SECONDARY_BUTTON}>Keep tournament</button>
          <button type="submit" className={DANGER_BUTTON}>Cancel tournament</button>
        </div>
      </form>
    </Modal>
  );
}

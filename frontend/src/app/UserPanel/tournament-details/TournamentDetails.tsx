"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { useUserData } from "@/app/UserPanel/layout/UserDataProvider";
import { StageHeader } from "@/components/GroundStage/GroundStage";
import Messages from "@/components/PlayerUI/Messages";
import { Block, CHALK_BUTTON, KEY_BUTTON, LINE_BUTTON, NotFound, PageBody } from "@/components/PlayerUI/PlayerUI";
import SquadForm from "@/components/PlayerUI/SquadForm";
import { DetailList, Field, StatusChip, TEXTAREA_CLASS } from "@/components/PanelUI/PanelUI";
import { USER_ROUTES } from "@/constants/routes";
import { DEMO_TODAY } from "@/content/TurfPanel/grounds";
import type { PlayerTournament } from "@/content/UserPanel/user.types";
import { formatShortDay, getCategoryId } from "@/lib/sports";
import { formatDate, formatMoney } from "@/lib/turfPanel";
import { countTeams, getRegistrationStatus, getTournamentState, venueTitle } from "@/lib/userPanel";

export default function TournamentDetails() {
  const id = useSearchParams().get("id");
  const { tournaments } = useUserData();
  const tournament = tournaments.find((item) => item.id === id);
  if (!tournament) return <NotFound what="Tournament" href={USER_ROUTES.tournaments} label="All tournaments" />;
  return <TournamentPage key={tournament.id} tournament={tournament} />;
}

function TournamentPage({ tournament }: { tournament: PlayerTournament }) {
  const router = useRouter();
  const { profile, venues, registrations, register, notify } = useUserData();
  const venue = venues.find((item) => item.id === tournament.venueId);
  const mine = registrations.find((item) => item.tournamentId === tournament.id && item.status === "Active" && item.approval !== "Declined");
  const teams = countTeams(tournament, registrations);
  const state = getTournamentState(tournament, teams);
  const isOpen = state === "Registration open";
  const canRegister = isOpen && !mine && tournament.entry === "Register";
  const ownTeam = mine && getRegistrationStatus(mine, tournament) === "Confirmed" ? [mine.team] : [];

  return (
    <>
      <StageHeader
        size="tall"
        shot={{ view: "cup", sport: getCategoryId(tournament.sport), hour: 19, cup: { title: tournament.title, plate: formatDate(tournament.startsOn).toUpperCase() } }}
        above={<Link href={USER_ROUTES.tournaments}>← All tournaments</Link>}
        title={tournament.title}
        description={<>{formatShortDay(tournament.startsOn)}{tournament.endsOn !== tournament.startsOn && ` to ${formatShortDay(tournament.endsOn)}`}<br />{venueTitle(venue)}</>}
      >
        {canRegister && <a href="#register" className={KEY_BUTTON}>Register a team</a>}
        {mine && <Link href={USER_ROUTES.myRegistrations} className={KEY_BUTTON}>See my registration</Link>}
        <a href="#ask" className={canRegister || mine ? CHALK_BUTTON : KEY_BUTTON}>{tournament.entry === "Inquiry only" ? "Send an inquiry" : "Ask the organizer"}</a>
      </StageHeader>
      <PageBody>
        <div className="grid items-start gap-10 lg:grid-cols-[1.2fr_1fr]">
          <Block title="About the tournament" action={<StatusChip status={mine ? getRegistrationStatus(mine, tournament) : state} />}>
            <div className="relative mb-5 aspect-[16/7] overflow-hidden rounded-2xl">
              <Image src={tournament.photos[0]} alt={venueTitle(venue)} fill sizes="(max-width: 1024px) 100vw, 640px" className="object-cover" />
            </div>
            <p className="max-w-[62ch] text-base text-body-text">{tournament.description}</p>
            <h3 className="mt-6 font-bold text-heading">Rules</h3>
            <p className="mt-1 max-w-[62ch] text-base text-body-text">{tournament.rules}</p>
            <h3 className="mt-5 font-bold text-heading">Who can play</h3>
            <p className="mt-1 max-w-[62ch] text-base text-body-text">{tournament.eligibility}</p>
          </Block>
          <div className="space-y-10">
            <Block title="Dates and fee">
              <DetailList
                items={[
                  { label: "Entry fee", value: tournament.entryFee ? `${formatMoney(tournament.entryFee)} a team` : "Free" },
                  { label: "Registration", value: `${formatDate(tournament.registrationOpens)} to ${formatDate(tournament.registrationCloses)}` },
                  { label: "Squad", value: `${tournament.minimumPlayers} to ${tournament.maximumPlayers} players` },
                  { label: "Ground", value: venue ? <Link href={`${USER_ROUTES.turfDetails}?id=${venue.id}`} className="text-(--accent) hover:underline">{venueTitle(venue)}</Link> : "" },
                  { label: "If you withdraw", value: tournament.cancellationTerms },
                ]}
              />
            </Block>
            <Block title="Teams" note={`${teams} of ${tournament.capacity} places are taken`}>
              <ol className="grid grid-cols-2 gap-x-6 border-t border-border text-sm">
                {Array.from({ length: tournament.capacity }, (_, idx) => {
                  const name = [...ownTeam, ...tournament.confirmedTeams][idx];
                  return (
                    <li key={idx} className="flex gap-3 border-b border-border py-2">
                      <span className="w-5 text-right text-secondary-text tabular-nums">{idx + 1}</span>
                      <span className={name ? "min-w-0 truncate font-semibold text-heading" : "text-secondary-text"}>{name ?? "Open"}</span>
                    </li>
                  );
                })}
              </ol>
            </Block>
          </div>
        </div>

        <div className="grid items-start gap-10 lg:grid-cols-[1.2fr_1fr]">
          {canRegister ? (
            <section id="register" className="scroll-mt-20 rounded-2xl border border-border bg-card p-5">
              <h2 className="text-xl font-bold tracking-tight text-heading">Register a team</h2>
              <p className="mt-1 mb-5 text-sm text-secondary-text">
                {tournament.approvalRequired ? "The organizer checks your team first. " : "Your team is accepted straight away. "}
                {tournament.entryFee ? `You pay ${formatMoney(tournament.entryFee)} after that.` : "There is no fee."}
              </p>
              <SquadForm
                tournament={tournament}
                start={{ team: "", players: [profile.name], contact: profile.mobile }}
                submitLabel="Register team"
                onSubmit={(squad) => {
                  register(tournament, squad.team, squad.players, squad.contact);
                  notify(tournament.approvalRequired ? `${squad.team} is registered. The organizer decides next.` : tournament.entryFee ? `${squad.team} is accepted. Pay to confirm.` : `${squad.team} is in.`);
                  router.push(USER_ROUTES.myRegistrations);
                }}
              />
            </section>
          ) : (
            <Block title="Registration">
              <p className="max-w-[60ch] text-base text-body-text">
                {mine ? `${mine.team} is registered. Change your squad or withdraw from My Registrations.` : isOpen ? "This organizer takes teams by inquiry. Send your team details and they reply to you here." : `${state}. You cannot register right now.`}
              </p>
              {mine && <Link href={USER_ROUTES.myRegistrations} className={`${LINE_BUTTON} mt-4`}>My registrations</Link>}
            </Block>
          )}
          <AskOrganizer tournament={tournament} />
        </div>
      </PageBody>
    </>
  );
}

function AskOrganizer({ tournament }: { tournament: PlayerTournament }) {
  const { questions, setQuestions, notify } = useUserData();
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const thread = questions.find((item) => item.tournamentId === tournament.id);

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!text.trim()) return setError("Write your message first.");
    const message = { author: "You" as const, text: text.trim(), sentOn: DEMO_TODAY };
    setQuestions((prev) =>
      thread
        ? prev.map((item) => (item.id === thread.id ? { ...item, messages: [...item.messages, message] } : item))
        : [...prev, { id: `QA-${5 + prev.length}`, tournamentId: tournament.id, messages: [message] }],
    );
    setText("");
    notify("Sent to the organizer. The reply shows up here.");
  };

  return (
    <section id="ask" className="scroll-mt-20 space-y-4">
      <h2 className="text-xl font-bold tracking-tight text-heading">{tournament.entry === "Inquiry only" ? "Send an inquiry" : "Ask the organizer"}</h2>
      {thread && <Messages messages={thread.messages} />}
      <form onSubmit={handleSubmit} noValidate className="space-y-3">
        <Field label="Your message" htmlFor={`ask-${tournament.id}`} error={error}>
          <textarea id={`ask-${tournament.id}`} value={text} maxLength={500} aria-invalid={Boolean(error)} onChange={(event) => { setText(event.target.value); setError(""); }} className={TEXTAREA_CLASS} />
        </Field>
        <button type="submit" className={LINE_BUTTON}>Send message</button>
      </form>
    </section>
  );
}

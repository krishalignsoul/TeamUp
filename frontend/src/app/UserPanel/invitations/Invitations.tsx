"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { useUserData } from "@/app/UserPanel/layout/UserDataProvider";
import { StageHeader } from "@/components/GroundStage/GroundStage";
import { Block, Disc, KEY_BUTTON, LINE_BUTTON, LINK, PageBody, Rows } from "@/components/PlayerUI/PlayerUI";
import { EmptyState, Field, INPUT_CLASS, Notice, StatusChip } from "@/components/PanelUI/PanelUI";
import { USER_ROUTES } from "@/constants/routes";
import { DEMO_TODAY } from "@/content/TurfPanel/grounds";
import { MEMBERS } from "@/content/UserPanel/people";
import type { Invitation } from "@/content/UserPanel/user.types";
import { formatShortDay, getCategoryId } from "@/lib/sports";
import { formatHour, hasStarted } from "@/lib/turfPanel";
import { getInitials } from "@/lib/userPanel";

export default function Invitations() {
  const query = useSearchParams().toString();
  const { matches, tournaments, invitations, answerInvitation, setInvitations, notify } = useUserData();
  const router = useRouter();
  const received = invitations.filter((item) => item.direction === "Received");
  const sent = invitations.filter((item) => item.direction === "Sent");
  const waiting = received.filter((item) => item.status === "Pending");

  const eventOf = (invitation: Invitation) => {
    if (invitation.kind === "Match") {
      const match = matches.find((item) => item.id === invitation.eventId);
      return match && { title: match.title, sport: match.sport, hour: match.startHour, when: `${formatShortDay(match.date)}, ${formatHour(match.startHour)}`, isOver: match.status !== "Open" || hasStarted(match.date, match.startHour), href: `${USER_ROUTES.matchDetails}?id=${match.id}`, next: `${USER_ROUTES.joinMatch}?id=${match.id}` };
    }
    const tournament = tournaments.find((item) => item.id === invitation.eventId);
    return tournament && { title: tournament.title, sport: tournament.sport, hour: 19, when: `from ${formatShortDay(tournament.startsOn)}`, isOver: tournament.registrationCloses < DEMO_TODAY, href: `${USER_ROUTES.tournamentDetails}?id=${tournament.id}`, next: `${USER_ROUTES.tournamentDetails}?id=${tournament.id}#register` };
  };
  const first = waiting.length ? eventOf(waiting[0]) : undefined;

  return (
    <>
      <StageHeader shot={{ view: "stand", sport: getCategoryId(first?.sport ?? "Football"), hour: first?.hour ?? 17 }} title="Invitations" description={waiting.length ? `${waiting.length} ${waiting.length === 1 ? "friend is" : "friends are"} waiting for your answer.` : "Bring your friends to a match or a tournament."} />
      <PageBody>
        <Block title="Sent to you">
          {received.length === 0 ? (
            <EmptyState title="No invitations" text="When a friend invites you, it shows up here." />
          ) : (
            <Rows>
              {received.map((item) => {
                const event = eventOf(item);
                const friend = MEMBERS.find((member) => member.id === item.memberId);
                if (!event || !friend) return null;
                const isOpen = item.status === "Pending" && !event.isOver;
                return (
                  <li key={item.id} className="flex flex-wrap items-center gap-x-4 gap-y-3 px-4 py-4 sm:px-5">
                    <Disc text={getInitials(friend.name)} size="size-11 text-sm" />
                    <div className="min-w-0 flex-1 basis-56 text-sm">
                      <p className="text-secondary-text">{friend.name} invites you to</p>
                      <Link href={event.href} className="text-base font-bold text-heading hover:underline">{event.title}</Link>
                      <p className="text-secondary-text">{event.when}</p>
                      {item.note && <p className="mt-1 text-body-text">“{item.note}”</p>}
                    </div>
                    {isOpen ? (
                      <div className="flex gap-3">
                        <button type="button" onClick={() => { answerInvitation(item.id, "Declined"); notify("Invitation declined."); }} className={LINE_BUTTON}>Decline<span className="sr-only"> {event.title}</span></button>
                        <button type="button" onClick={() => { answerInvitation(item.id, "Accepted"); notify(item.kind === "Match" ? "Accepted. Now ask for your place." : "Accepted. Now register your team."); router.push(event.next); }} className={KEY_BUTTON}>Accept<span className="sr-only"> {event.title}</span></button>
                      </div>
                    ) : (
                      <StatusChip status={item.status === "Pending" ? "Expired" : item.status} />
                    )}
                  </li>
                );
              })}
            </Rows>
          )}
        </Block>
        <div className="grid items-start gap-10 lg:grid-cols-2">
          <InviteForm key={query} />
          <Block title="Sent by you">
            {sent.length === 0 ? (
              <p className="text-sm text-secondary-text">You have not invited anyone yet.</p>
            ) : (
              <Rows>
                {sent.map((item) => (
                  <li key={item.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 text-sm">
                    <p><span className="block font-bold text-heading">{MEMBERS.find((member) => member.id === item.memberId)?.name}</span><span className="text-secondary-text">{eventOf(item)?.title}</span></p>
                    <span className="flex items-center gap-4">
                      <StatusChip status={item.status} />
                      {item.status === "Pending" && <button type="button" onClick={() => { setInvitations((prev) => prev.filter((entry) => entry.id !== item.id)); notify("Invitation taken back."); }} className={LINK}>Take back</button>}
                    </span>
                  </li>
                ))}
              </Rows>
            )}
          </Block>
        </div>
      </PageBody>
    </>
  );
}

function InviteForm() {
  const params = useSearchParams();
  const { me, friends, matches, tournaments, invitations, setInvitations, notify } = useUserData();
  const events = [
    ...matches.filter((match) => match.status === "Open" && !hasStarted(match.date, match.startHour) && (match.hostId === me || match.visibility === "Everyone")).sort((a, b) => Number(b.hostId === me) - Number(a.hostId === me)).map((match) => ({ id: match.id, kind: "Match" as const, label: `${match.title}, ${formatShortDay(match.date)}` })),
    ...tournaments.filter((item) => item.registrationCloses >= DEMO_TODAY).map((item) => ({ id: item.id, kind: "Tournament" as const, label: `${item.title}, ${formatShortDay(item.startsOn)}` })),
  ];
  const [eventId, setEventId] = useState(events.some((item) => item.id === params.get("event")) ? (params.get("event") ?? "") : "");
  const [chosen, setChosen] = useState<string[]>(friends[params.get("friend") ?? ""] === "Friends" ? [params.get("friend") ?? ""] : []);
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const mine = MEMBERS.filter((member) => friends[member.id] === "Friends");
  const isInvited = (memberId: string) => invitations.some((item) => item.direction === "Sent" && item.memberId === memberId && item.eventId === eventId && item.status !== "Declined");

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const target = events.find((item) => item.id === eventId);
    const people = chosen.filter((id) => !isInvited(id));
    if (!target) return setError("Choose a match or tournament.");
    if (people.length === 0) return setError("Choose at least one friend who is not invited yet.");
    setInvitations((prev) => [...people.map((memberId, idx): Invitation => ({ id: `IN-${40 + prev.length + idx}`, direction: "Sent", memberId, kind: target.kind, eventId: target.id, note: note.trim(), sentOn: DEMO_TODAY, status: "Pending" })), ...prev]);
    notify(`${people.length} ${people.length === 1 ? "invitation" : "invitations"} sent.`);
    setChosen([]);
    setNote("");
  };

  return (
    <Block title="Invite friends">
      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        <Field label="To" htmlFor="invite-event">
          <select id="invite-event" value={eventId} onChange={(event) => { setEventId(event.target.value); setError(""); }} className={INPUT_CLASS}>
            <option value="">Choose a match or tournament</option>
            {(["Match", "Tournament"] as const).map((kind) => (
              <optgroup key={kind} label={kind === "Match" ? "Matches" : "Tournaments"}>
                {events.filter((item) => item.kind === kind).map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}
              </optgroup>
            ))}
          </select>
        </Field>
        <fieldset>
          <legend className="text-xs font-semibold text-secondary-text">Friends</legend>
          {mine.length === 0 && <p className="mt-1 text-sm text-secondary-text">Add friends first.</p>}
          <div className="mt-2 flex flex-wrap gap-2">
            {mine.map((member) => {
              const isOff = Boolean(eventId) && isInvited(member.id);
              return (
                <label key={member.id} className={`flex items-center gap-2.5 rounded-full border-[1.5px] border-border bg-card py-1.5 pr-4 pl-1.5 text-sm font-semibold text-heading has-checked:border-[#65a30d] has-checked:bg-[#a3e635]/20 has-focus-visible:outline-3 has-focus-visible:outline-[#65a30d] ${isOff ? "opacity-55" : "cursor-pointer"}`}>
                  <input type="checkbox" className="sr-only" disabled={isOff} checked={chosen.includes(member.id) && !isOff} onChange={() => { setChosen((prev) => (prev.includes(member.id) ? prev.filter((id) => id !== member.id) : [...prev, member.id])); setError(""); }} />
                  <Disc text={getInitials(member.name)} tone={chosen.includes(member.id) && !isOff ? "lime" : "white"} size="size-8 text-xs" />
                  {member.name}{isOff && " (invited)"}
                </label>
              );
            })}
          </div>
        </fieldset>
        <Field label="Note (optional)" htmlFor="invite-note">
          <input id="invite-note" value={note} maxLength={120} onChange={(event) => setNote(event.target.value)} className={INPUT_CLASS} />
        </Field>
        {error && <div role="alert"><Notice tone="error">{error}</Notice></div>}
        <button type="submit" className={KEY_BUTTON}>Send invitations</button>
      </form>
    </Block>
  );
}

"use client";

import Link from "next/link";
import { useState } from "react";
import { useUserData } from "@/app/UserPanel/layout/UserDataProvider";
import { StageHeader, type StagePlace } from "@/components/GroundStage/GroundStage";
import { Block, CHALK_BUTTON, Disc, KEY_BUTTON, LINE_BUTTON, LINK, PageBody, Rows, STOP_BUTTON } from "@/components/PlayerUI/PlayerUI";
import { EmptyState, Field, INPUT_CLASS, Modal } from "@/components/PanelUI/PanelUI";
import { USER_ROUTES } from "@/constants/routes";
import { MEMBERS } from "@/content/UserPanel/people";
import type { Member } from "@/content/UserPanel/user.types";
import { getInitials } from "@/lib/userPanel";

const TEAM = 7;

export default function Friends() {
  const { me, profile, friends, setFriend, notify } = useUserData();
  const [search, setSearch] = useState("");
  const [removing, setRemoving] = useState<Member | null>(null);
  const withStatus = (status?: string) => MEMBERS.filter((member) => friends[member.id] === status);
  const mine = withStatus("Friends");
  const received = withStatus("Received");
  const sent = withStatus("Sent");

  // Hidden profiles, and those only friends may see, never show up in a search
  const words = search.trim().toLowerCase();
  const found = words.length < 2 ? [] : MEMBERS.filter((member) => (member.visibility === "Everyone" || friends[member.id] === "Friends") && `${member.name} ${member.username} ${member.area} ${member.sports.join(" ")}`.toLowerCase().includes(words));

  // Your own seven, lined up on the pitch
  const squad: StagePlace[] = [
    { id: me, label: getInitials(profile.name), name: profile.name, state: "you" },
    ...mine.map((member): StagePlace => ({ id: member.id, label: getInitials(member.name), name: member.name, state: "taken" })),
    ...received.map((member): StagePlace => ({ id: member.id, label: getInitials(member.name), name: `${member.name} wants to be friends`, state: "waiting" })),
  ];
  const places = [...squad, ...Array.from({ length: Math.max(TEAM - squad.length, 0) }, (_, idx): StagePlace => ({ id: `open-${idx}`, label: "", name: "Find a friend for this place", state: "open" }))];

  const accept = (member: Member) => {
    setFriend(member.id, "Friends");
    notify(`You and ${member.name} are friends now.`);
  };
  const actionFor = (member: Member) => {
    const status = friends[member.id];
    if (status === "Friends") return <span className="text-sm font-semibold text-secondary-text">Friends</span>;
    if (status === "Sent") return <button type="button" onClick={() => { setFriend(member.id); notify("Request taken back."); }} className={LINK}>Take back request<span className="sr-only"> to {member.name}</span></button>;
    if (status === "Received") return <button type="button" onClick={() => accept(member)} className={KEY_BUTTON}>Accept<span className="sr-only"> {member.name}</span></button>;
    return <button type="button" onClick={() => { setFriend(member.id, "Sent"); notify(`Friend request sent to ${member.name}.`); }} className={LINE_BUTTON}>Add friend<span className="sr-only">: {member.name}</span></button>;
  };

  return (
    <>
      <StageHeader
        size="tall"
        shot={{ view: "board", sport: "football", hour: 18.5, places }}
        onPick={(id) => { if (id.startsWith("open-")) document.getElementById("friend-search")?.focus(); }}
        title="Your team"
        description={<>{mine.length} {mine.length === 1 ? "friend" : "friends"} on the pitch{received.length > 0 && `, ${received.length} asking to join`}.<br />Press an open ring to find someone.</>}
      >
        <Link href={USER_ROUTES.invitations} className={CHALK_BUTTON}>Invite to a game</Link>
      </StageHeader>
      <PageBody>
        <Block title="Find players" note="Only people who let others see their profile show up.">
          <Field label="Name, username, area or sport" htmlFor="friend-search" className="max-w-md">
            <input id="friend-search" type="search" value={search} onChange={(event) => setSearch(event.target.value)} className={INPUT_CLASS} />
          </Field>
          {words.length >= 2 && (
            <div className="mt-4" aria-live="polite">
              {found.length === 0 ? <p className="text-sm text-secondary-text">No players found for “{search.trim()}”.</p> : <Rows>{found.map((member) => <Person key={member.id} member={member}>{actionFor(member)}</Person>)}</Rows>}
            </div>
          )}
        </Block>

        {received.length > 0 && (
          <Block title="Friend requests">
            <Rows>
              {received.map((member) => (
                <Person key={member.id} member={member} tone="orange">
                  <button type="button" onClick={() => { setFriend(member.id); notify("Request declined."); }} className={LINE_BUTTON}>Decline<span className="sr-only"> {member.name}</span></button>
                  <button type="button" onClick={() => accept(member)} className={KEY_BUTTON}>Accept<span className="sr-only"> {member.name}</span></button>
                </Person>
              ))}
            </Rows>
          </Block>
        )}

        <Block title={`Friends (${mine.length})`}>
          {mine.length === 0 ? (
            <EmptyState title="No friends yet" text="Search above to find people you play with." />
          ) : (
            <Rows>
              {mine.map((member) => (
                <Person key={member.id} member={member}>
                  <Link href={`${USER_ROUTES.invitations}?friend=${member.id}`} className={LINE_BUTTON}>Invite<span className="sr-only"> {member.name}</span></Link>
                  <button type="button" onClick={() => setRemoving(member)} className={LINK}>Remove<span className="sr-only"> {member.name}</span></button>
                </Person>
              ))}
            </Rows>
          )}
        </Block>

        {sent.length > 0 && <Block title="Waiting for an answer"><Rows>{sent.map((member) => <Person key={member.id} member={member}>{actionFor(member)}</Person>)}</Rows></Block>}
      </PageBody>
      {removing && (
        <Modal title={`Remove ${removing.name}?`} onClose={() => setRemoving(null)}>
          <p className="text-sm text-body-text">They are not told. You can send a new request later.</p>
          <div className="mt-5 flex flex-wrap justify-end gap-3">
            <button type="button" onClick={() => setRemoving(null)} className={LINE_BUTTON}>Keep friend</button>
            <button type="button" onClick={() => { setFriend(removing.id); notify(`${removing.name} was removed.`); setRemoving(null); }} className={STOP_BUTTON}>Remove friend</button>
          </div>
        </Modal>
      )}
    </>
  );
}

function Person({ member, tone = "white", children }: { member: Member; tone?: "white" | "orange"; children: React.ReactNode }) {
  return (
    <li className="flex flex-wrap items-center gap-x-4 gap-y-3 px-4 py-3.5 sm:px-5">
      <Disc text={getInitials(member.name)} tone={tone} size="size-11 text-sm" />
      <p className="min-w-0 flex-1 basis-44 text-sm">
        <span className="block font-bold text-heading">{member.name}</span>
        <span className="block text-secondary-text">{member.area}, plays {member.sports.join(" and ")}</span>
      </p>
      <div className="flex items-center gap-4">{children}</div>
    </li>
  );
}

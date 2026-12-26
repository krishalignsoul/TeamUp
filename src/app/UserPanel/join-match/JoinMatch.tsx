"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { useUserData, type Guest } from "@/app/UserPanel/layout/UserDataProvider";
import { StageHeader } from "@/components/GroundStage/GroundStage";
import { getStagePlaces, OPEN_PLACE } from "@/components/PlayerUI/matchPlaces";
import { Block, Disc, KEY_BUTTON, LINE_BUTTON, LINK, NotFound, PageBody } from "@/components/PlayerUI/PlayerUI";
import { DetailList, Field, INPUT_CLASS, Notice } from "@/components/PanelUI/PanelUI";
import { USER_ROUTES } from "@/constants/routes";
import { matchRules } from "@/content/UserPanel/matches";
import type { Match } from "@/content/UserPanel/user.types";
import { getCategoryId } from "@/lib/sports";
import { formatDay, formatMoney, formatTime } from "@/lib/turfPanel";
import { getInitials, getMatchSpots, getMatchState } from "@/lib/userPanel";
import { PHONE_REGEX } from "@/lib/utils";

export default function JoinMatch() {
  const id = useSearchParams().get("id");
  const { me, matches, spots } = useUserData();
  const match = matches.find((item) => item.id === id && item.hostId !== me);
  if (!match) return <NotFound what="Match" href={USER_ROUTES.matches} label="All matches" />;
  const state = getMatchState(match, getMatchSpots(match, spots).open);
  if (state !== "Open" && state !== "Almost full") {
    return (
      <>
        <StageHeader shot={{ view: "board", sport: getCategoryId(match.sport), hour: match.startHour + 0.5, places: getStagePlaces(match, spots, me) }} title="No places left to ask for" description={`${match.title} is ${state.toLowerCase()}.`}>
          <Link href={USER_ROUTES.matches} className={KEY_BUTTON}>Find another match</Link>
        </StageHeader>
        <PageBody><p className="text-sm text-secondary-text">If someone gives up a place, the match opens again.</p></PageBody>
      </>
    );
  }
  return <JoinForm key={match.id} match={match} />;
}

function JoinForm({ match }: { match: Match }) {
  const router = useRouter();
  const { me, profile, spots, requestPlaces, notify } = useUserData();
  const { all, open } = getMatchSpots(match, spots);
  const hasPlace = all.some((spot) => spot.memberId === me && !spot.isGuest && spot.status === "Active" && spot.approval !== "Declined");
  const [isPlaying, setIsPlaying] = useState(!hasPlace);
  const [guests, setGuests] = useState<Guest[]>([]);
  const [error, setError] = useState("");
  const names = [...(isPlaying ? [profile.name] : []), ...guests.map((guest) => guest.name)];
  const canAdd = guests.length < matchRules.maximumGuests && names.length < open;

  const addGuest = () => {
    setError("");
    if (canAdd) setGuests((prev) => [...prev, { name: "", contact: "" }]);
    else setError(names.length >= open ? "There are no more open places." : `You can bring up to ${matchRules.maximumGuests} guests.`);
  };
  const editGuest = (idx: number, change: Partial<Guest>) => {
    setGuests((prev) => prev.map((guest, position) => (position === idx ? { ...guest, ...change } : guest)));
    setError("");
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (names.length === 0) return setError("Choose at least one place.");
    if (guests.some((guest) => !guest.name.trim())) return setError("Enter a name for each guest.");
    if (guests.some((guest) => !PHONE_REGEX.test(guest.contact.trim()))) return setError("Enter a valid mobile number for each guest.");
    requestPlaces(match, isPlaying, guests.map((guest) => ({ name: guest.name.trim(), contact: guest.contact.trim() })));
    notify(`Request sent for ${names.length} ${names.length === 1 ? "place" : "places"}. The host decides next.`);
    router.push(USER_ROUTES.myMatches);
  };

  return (
    <>
      <StageHeader
        size="tall"
        shot={{ view: "board", sport: getCategoryId(match.sport), hour: match.startHour + 0.5, places: getStagePlaces(match, spots, me, { chosen: names }) }}
        onPick={(placeId) => {
          if (!placeId.startsWith(OPEN_PLACE)) return;
          if (!isPlaying && !hasPlace) setIsPlaying(true);
          else addGuest();
        }}
        above={<Link href={`${USER_ROUTES.matchDetails}?id=${match.id}`}>← {match.title}</Link>}
        title="Take your place"
        description={<>Press an open ring on the pitch to add a guest.<br />{formatDay(match.date)}, {formatTime(match.startHour, match.hours)}</>}
      />
      <PageBody>
        <form onSubmit={handleSubmit} noValidate className="grid items-start gap-10 lg:grid-cols-[1.4fr_1fr]">
          <Block title="Who is coming?" note={`${open} ${open === 1 ? "place is" : "places are"} open. Each person needs one.`}>
            <div className="space-y-4">
              <label className={`flex items-center gap-4 rounded-2xl border-[1.5px] border-border bg-card p-4 ${hasPlace ? "opacity-70" : "cursor-pointer has-checked:border-[#65a30d]"}`}>
                <Disc text={getInitials(profile.name)} tone="lime" size="size-11 text-sm" />
                <span className="flex-1">
                  <span className="block font-bold text-heading">{profile.name}</span>
                  <span className="block text-sm text-secondary-text">{hasPlace ? "You already asked for your place" : "You"}</span>
                </span>
                {!hasPlace && <input type="checkbox" checked={isPlaying} onChange={(event) => { setIsPlaying(event.target.checked); setError(""); }} aria-label="I am playing" className="size-5 accent-[#4d7c0f]" />}
              </label>
              {guests.map((guest, idx) => (
                <fieldset key={idx} className="flex flex-wrap items-end gap-4 rounded-2xl border-[1.5px] border-border bg-card p-4">
                  <legend className="sr-only">Guest {idx + 1}</legend>
                  <Disc text={getInitials(guest.name) || "+1"} tone="yellow" size="size-11 text-sm" />
                  <Field label="Guest name" htmlFor={`guest-name-${idx}`} className="flex-1 basis-40">
                    <input id={`guest-name-${idx}`} value={guest.name} onChange={(event) => editGuest(idx, { name: event.target.value })} className={INPUT_CLASS} />
                  </Field>
                  <Field label="Mobile number" htmlFor={`guest-contact-${idx}`} className="flex-1 basis-40">
                    <input id={`guest-contact-${idx}`} type="tel" value={guest.contact} onChange={(event) => editGuest(idx, { contact: event.target.value })} className={INPUT_CLASS} />
                  </Field>
                  <button type="button" onClick={() => setGuests((prev) => prev.filter((_, position) => position !== idx))} className={`${LINK} h-10`}>Remove<span className="sr-only"> guest {idx + 1}</span></button>
                </fieldset>
              ))}
              <button type="button" onClick={addGuest} disabled={!canAdd} className={LINE_BUTTON}>Add a guest</button>
            </div>
          </Block>
          <div className="space-y-5 rounded-2xl border border-border bg-card p-5">
            <DetailList
              items={[
                { label: "Places", value: String(names.length) },
                { label: "Fee for each", value: match.fee ? formatMoney(match.fee) : "Free" },
                { label: "To pay after approval", value: formatMoney(names.length * match.fee) },
              ]}
            />
            <p className="text-sm text-secondary-text">You pay nothing now. The host approves first, and your places are confirmed once you have paid.</p>
            {error && <div role="alert"><Notice tone="error">{error}</Notice></div>}
            <button type="submit" className={`${KEY_BUTTON} w-full`}>Send request</button>
          </div>
        </form>
      </PageBody>
    </>
  );
}

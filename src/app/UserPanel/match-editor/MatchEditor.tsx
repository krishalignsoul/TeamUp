"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { useUserData } from "@/app/UserPanel/layout/UserDataProvider";
import { StageHeader } from "@/components/GroundStage/GroundStage";
import { getStagePlaces } from "@/components/PlayerUI/matchPlaces";
import { Block, KEY_BUTTON, LINE_BUTTON, NotFound, PageBody } from "@/components/PlayerUI/PlayerUI";
import { DetailList, Field, INPUT_CLASS, Notice, TEXTAREA_CLASS } from "@/components/PanelUI/PanelUI";
import { USER_ROUTES } from "@/constants/routes";
import { COMMISSION_PERCENT } from "@/content/UserPanel/account";
import { matchRules } from "@/content/UserPanel/matches";
import type { Match, MatchSpot, MatchVisibility } from "@/content/UserPanel/user.types";
import { getCategoryId } from "@/lib/sports";
import { formatDay, formatMoney, formatTime, getBookingStatus, hasStarted } from "@/lib/turfPanel";
import { getMatchSpots, isHostSpot, venueTitle } from "@/lib/userPanel";

const VISIBILITY: { value: MatchVisibility; text: string }[] = [
  { value: "Everyone", text: "Anyone on TeamUp can find it" },
  { value: "Friends", text: "Only your friends see it" },
  { value: "Invited players", text: "Only people you invite" },
];
const TEAM_SIZES: Record<string, number> = { Football: 14, "Box Cricket": 12, Cricket: 22, Badminton: 4, "Table Tennis": 4, Tennis: 4, Padel: 4 };

export default function MatchEditor() {
  const params = useSearchParams();
  const { me, bookings, matches, venues } = useUserData();
  const existing = matches.find((item) => item.id === params.get("match") && item.hostId === me);
  const booking = bookings.find((item) => item.id === (existing?.bookingId ?? params.get("booking")));
  const venue = venues.find((item) => item.id === booking?.groundId);
  const isUsable = booking && getBookingStatus(booking) === "Confirmed" && !hasStarted(booking.date, booking.startHour) && (existing ? existing.status === "Open" : !booking.matchId);
  if (!venue || !booking || !isUsable) return <NotFound what="Booking for this match" href={USER_ROUTES.host} label="Host a match" />;

  const start: Match = existing ?? {
    id: `MT-${booking.id.slice(3)}`, title: "", sport: venue.sports[0], groundId: venue.id, bookingId: booking.id, date: booking.date, startHour: booking.startHour, hours: booking.hours,
    hostId: me, hostPlays: true, capacity: TEAM_SIZES[venue.sports[0]] ?? 10, fee: 0, visibility: "Everyone", description: "", whatsappUrl: "", status: "Open",
  };
  return <EditorForm key={start.id} start={start} isNew={!existing} sports={venue.sports} place={venueTitle(venue)} cost={booking.total} />;
}

function EditorForm({ start, isNew, sports, place, cost }: { start: Match; isNew: boolean; sports: string[]; place: string; cost: number }) {
  const router = useRouter();
  const { me, profile, spots, saveMatch, notify } = useUserData();
  const [form, setForm] = useState({ ...start, capacity: String(start.capacity), fee: String(start.fee) });
  const [errors, setErrors] = useState<Partial<Record<"title" | "capacity" | "fee" | "whatsappUrl", string>>>({});

  const { confirmed, unpaid } = getMatchSpots(start, spots);
  const taken = isNew ? 1 : confirmed.length + unpaid.length;
  const hasPaid = confirmed.some((spot) => spot.payment === "Paid" && !isHostSpot(start, spot));
  const capacity = Number(form.capacity);
  const fee = Number(form.fee);
  const isCapacityOk = Number.isInteger(capacity) && capacity >= matchRules.minimumCapacity && capacity <= matchRules.maximumCapacity;
  const paying = Math.max((isCapacityOk ? capacity : 0) - (form.hostPlays ? 1 : 0), 0);

  // The pitch shows the match as it will be, while you type
  const draft: Match = { ...form, capacity: isCapacityOk ? capacity : start.capacity, fee: Number.isFinite(fee) ? fee : 0 };
  const hostSpot: MatchSpot = { id: "host", matchId: start.id, name: profile.name, memberId: me, isGuest: false, approval: "Approved", payment: "Not due", status: "Active", requestedOn: start.date };
  const places = getStagePlaces(draft, isNew ? [hostSpot] : spots, me);

  const update = <K extends keyof typeof form>(key: K, value: (typeof form)[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => ({ ...prev, [key]: undefined }));
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const next: typeof errors = {};
    if (!form.title.trim()) next.title = "Give the match a name.";
    if (!isCapacityOk) next.capacity = `Choose between ${matchRules.minimumCapacity} and ${matchRules.maximumCapacity} players.`;
    else if (capacity < taken) next.capacity = `${taken} places are already taken.`;
    if (form.fee.trim() === "" || !Number.isInteger(fee) || fee < 0 || fee > 5000) next.fee = "Enter a whole amount from 0 to 5,000.";
    if (!/^https:\/\/chat\.whatsapp\.com\/\S+$/.test(form.whatsappUrl.trim())) next.whatsappUrl = "Paste a group link that starts with https://chat.whatsapp.com/";
    setErrors(next);
    if (Object.keys(next).length > 0) return;
    saveMatch({ ...form, title: form.title.trim(), description: form.description.trim(), whatsappUrl: form.whatsappUrl.trim(), capacity, fee });
    notify(isNew ? `${form.title.trim()} is published.` : "Changes saved.");
    router.push(`${USER_ROUTES.manageMatch}?id=${start.id}`);
  };

  return (
    <>
      <StageHeader
        size="tall"
        shot={{ view: "board", sport: getCategoryId(form.sport), hour: start.startHour + 0.5, places }}
        above={<Link href={isNew ? USER_ROUTES.host : `${USER_ROUTES.manageMatch}?id=${start.id}`}>← {isNew ? "Host a match" : "Manage my match"}</Link>}
        title={form.title.trim() || "Name your match"}
        description={<>{formatDay(start.date)}, {formatTime(start.startHour, start.hours)}<br />{place}</>}
      />
      <PageBody>
        <form onSubmit={handleSubmit} noValidate className="grid items-start gap-10 lg:grid-cols-[1.5fr_1fr]">
          <Block title={isNew ? "Set up the match" : "Edit the match"} note="The pitch above changes as you do.">
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Match name" htmlFor="match-title" error={errors.title} className="sm:col-span-2">
                <input id="match-title" value={form.title} maxLength={48} aria-invalid={Boolean(errors.title)} onChange={(event) => update("title", event.target.value)} placeholder="Monday Night 5v5" className={INPUT_CLASS} />
              </Field>
              <Field label="Sport" htmlFor="match-sport-edit" hint={isNew ? undefined : "The sport stays the same after publishing."}>
                <select
                  id="match-sport-edit"
                  value={form.sport}
                  disabled={!isNew}
                  onChange={(event) => {
                    update("sport", event.target.value);
                    update("capacity", String(TEAM_SIZES[event.target.value] ?? 10));
                  }}
                  className={INPUT_CLASS}
                >
                  {sports.map((item) => <option key={item}>{item}</option>)}
                </select>
              </Field>
              <Field label="Players in total" htmlFor="match-capacity" error={errors.capacity}>
                <input id="match-capacity" type="number" inputMode="numeric" min={matchRules.minimumCapacity} max={matchRules.maximumCapacity} value={form.capacity} aria-invalid={Boolean(errors.capacity)} onChange={(event) => update("capacity", event.target.value)} className={INPUT_CLASS} />
              </Field>
              <Field label="Fee for each player (₹)" htmlFor="match-fee" error={errors.fee} hint={hasPaid ? "Players have already paid, so the fee is fixed." : "0 makes the match free."}>
                <input id="match-fee" type="number" inputMode="numeric" min={0} value={form.fee} disabled={hasPaid} aria-invalid={Boolean(errors.fee)} onChange={(event) => update("fee", event.target.value)} className={INPUT_CLASS} />
              </Field>
              <Field label="Who can see it" htmlFor="match-visibility" hint={VISIBILITY.find((item) => item.value === form.visibility)?.text}>
                <select id="match-visibility" value={form.visibility} onChange={(event) => update("visibility", event.target.value as MatchVisibility)} className={INPUT_CLASS}>
                  {VISIBILITY.map((item) => <option key={item.value}>{item.value}</option>)}
                </select>
              </Field>
              <Field label="WhatsApp group link" htmlFor="match-whatsapp" error={errors.whatsappUrl} hint="Only confirmed players see this." className="sm:col-span-2">
                <input id="match-whatsapp" type="url" value={form.whatsappUrl} aria-invalid={Boolean(errors.whatsappUrl)} onChange={(event) => update("whatsappUrl", event.target.value)} placeholder="https://chat.whatsapp.com/…" className={INPUT_CLASS} />
              </Field>
              <Field label="What should players know?" htmlFor="match-description" className="sm:col-span-2">
                <textarea id="match-description" value={form.description} maxLength={300} onChange={(event) => update("description", event.target.value)} className={TEXTAREA_CLASS} />
              </Field>
              <label className="flex cursor-pointer items-center gap-3 text-sm font-semibold text-heading sm:col-span-2">
                <input type="checkbox" checked={form.hostPlays} onChange={(event) => update("hostPlays", event.target.checked)} className="size-5 accent-[#4d7c0f]" />
                I am playing too, so keep a place for me
              </label>
            </div>
          </Block>
          <div className="space-y-5 rounded-2xl border border-border bg-card p-5">
            <DetailList
              items={[
                { label: "You paid for the ground", value: formatMoney(cost) },
                { label: `If ${paying} players pay`, value: formatMoney(paying * draft.fee) },
                { label: `TeamUp commission (${COMMISSION_PERCENT}%)`, value: `−${formatMoney(Math.round((paying * draft.fee * COMMISSION_PERCENT) / 100))}` },
                { label: "Your share", value: formatMoney(paying * draft.fee - Math.round((paying * draft.fee * COMMISSION_PERCENT) / 100)) },
              ]}
            />
            <p className="text-sm text-secondary-text">Your share is held until the match ends. Then you can withdraw it.</p>
            {Object.values(errors).some(Boolean) && <div role="alert"><Notice tone="error">Check the marked fields.</Notice></div>}
            <div className="flex flex-wrap gap-3">
              <button type="submit" className={`${KEY_BUTTON} flex-1`}>{isNew ? "Publish match" : "Save changes"}</button>
              <Link href={isNew ? USER_ROUTES.host : `${USER_ROUTES.manageMatch}?id=${start.id}`} className={LINE_BUTTON}>Cancel</Link>
            </div>
          </div>
        </form>
      </PageBody>
    </>
  );
}

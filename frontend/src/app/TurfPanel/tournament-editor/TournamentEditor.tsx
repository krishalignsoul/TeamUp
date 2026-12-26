"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import {
  EmptyState,
  Field,
  INPUT_CLASS,
  PageHeader,
  Panel,
  PhotoPicker,
  PRIMARY_BUTTON,
  SECONDARY_BUTTON,
  TEXTAREA_CLASS,
} from "@/components/PanelUI/PanelUI";
import { TURF_ROUTES } from "@/constants/routes";
import { DEMO_TODAY, SPORTS } from "@/content/TurfPanel/grounds";
import type { Tournament } from "@/content/TurfPanel/turf.types";
import { formatDay, formatTime } from "@/lib/turfPanel";
import { useTurfData } from "@/app/TurfPanel/layout/TurfDataProvider";

const EMPTY_TOURNAMENT: Tournament = {
  id: "",
  title: "",
  sport: SPORTS[0],
  description: "",
  photos: [],
  registrationOpens: DEMO_TODAY,
  registrationCloses: "",
  startsOn: "",
  endsOn: "",
  capacity: 8,
  entryFee: 0,
  approvalRequired: true,
  eligibility: "",
  rules: "",
  cancellationTerms: "Full refund if the organizer cancels.",
  bookingIds: [],
  status: "Draft",
};

export default function TournamentEditor() {
  const id = useSearchParams().get("id");
  const { bfcacheId } = useRouter();
  const { tournaments } = useTurfData();
  const tournament = tournaments.find((item) => item.id === id);

  if (id && (!tournament || tournament.status === "Cancelled" || tournament.status === "Completed")) {
    return (
      <EmptyState title="This tournament cannot be edited" text="It was not found, or it has already finished or been cancelled.">
        <Link href={TURF_ROUTES.myTournaments} className={SECONDARY_BUTTON}>My Tournaments</Link>
      </EmptyState>
    );
  }

  // Next.js keeps visited pages in memory. This key gives each new visit a fresh form.
  return <TournamentForm key={`${id ?? "new"}-${bfcacheId}`} tournament={tournament} />;
}

function TournamentForm({ tournament }: { tournament?: Tournament }) {
  const router = useRouter();
  const { tournaments, setTournaments, bookings, grounds, entrants, notify } = useTurfData();
  const [form, setForm] = useState(tournament ?? EMPTY_TOURNAMENT);
  const [capacity, setCapacity] = useState(String(form.capacity));
  const [entryFee, setEntryFee] = useState(String(form.entryFee));
  const [errors, setErrors] = useState<Record<string, string>>({});

  const entries = entrants.filter((item) => item.tournamentId === tournament?.id && item.approval !== "Declined");
  const approvedCount = entries.filter((item) => item.approval === "Approved").length;
  const isPublished = tournament?.status === "Published";
  const linkable = bookings.filter(
    (item) =>
      item.purpose === "Tournament" &&
      item.status === "Confirmed" &&
      item.date >= DEMO_TODAY &&
      !tournaments.some((other) => other.id !== form.id && other.status !== "Cancelled" && other.bookingIds.includes(item.id)),
  );

  const update = <K extends keyof Tournament>(key: K, value: Tournament[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => ({ ...prev, [key]: "" }));
  };

  const save = (publish: boolean) => {
    const nextErrors: Record<string, string> = {};
    if (!form.title.trim()) nextErrors.title = "Enter a title.";
    if (publish) {
      if (!form.registrationOpens) nextErrors.registrationOpens = "Choose a date.";
      if (!form.registrationCloses) nextErrors.registrationCloses = "Choose a date.";
      else if (form.registrationCloses < form.registrationOpens) nextErrors.registrationCloses = "Must be after registration opens.";
      if (!form.startsOn) nextErrors.startsOn = "Choose a date.";
      else if (form.startsOn < DEMO_TODAY) nextErrors.startsOn = "Choose today or a later date.";
      else if (form.registrationCloses > form.startsOn) nextErrors.startsOn = "Must be on or after the day registration closes.";
      if (!form.endsOn) nextErrors.endsOn = "Choose a date.";
      else if (form.endsOn < form.startsOn) nextErrors.endsOn = "Must be on or after the start date.";
      if (!form.eligibility.trim()) nextErrors.eligibility = "Say who can enter.";
      if (!form.rules.trim()) nextErrors.rules = "Enter the event rules.";
      if (form.bookingIds.length === 0) nextErrors.bookingIds = "Link at least one booked ground.";
      else if (bookings.some((item) => form.bookingIds.includes(item.id) && (item.date < form.startsOn || item.date > form.endsOn))) {
        nextErrors.bookingIds = "Every linked booking must fall between the start and end dates.";
      }
    }
    if (!Number.isInteger(Number(capacity)) || Number(capacity) < 2) nextErrors.capacity = "Enter at least 2 places.";
    else if (Number(capacity) < approvedCount) nextErrors.capacity = `${approvedCount} entries are already approved.`;
    if (entryFee.trim() === "" || Number(entryFee) < 0) nextErrors.entryFee = "Enter ₹0 or more.";
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      notify("Check the marked fields and try again.");
      return;
    }

    const saved: Tournament = {
      ...form,
      id: form.id || `TR-${310 + tournaments.length}`,
      title: form.title.trim(),
      capacity: Number(capacity),
      entryFee: Number(entryFee),
      status: publish ? "Published" : "Draft",
    };
    setTournaments((prev) => (tournament ? prev.map((item) => (item.id === tournament.id ? saved : item)) : [...prev, saved]));
    notify(publish ? `${saved.title} is ${isPublished ? "updated" : "published"}.` : `${saved.title} saved as a draft.`);
    router.push(TURF_ROUTES.myTournaments);
  };

  const dateField = (key: "registrationOpens" | "registrationCloses" | "startsOn" | "endsOn", label: string) => (
    <Field label={label} htmlFor={`event-${key}`} error={errors[key]}>
      <input id={`event-${key}`} type="date" value={form[key]} aria-invalid={Boolean(errors[key])} onChange={(event) => update(key, event.target.value)} className={INPUT_CLASS} />
    </Field>
  );

  const textArea = (key: "description" | "eligibility" | "rules" | "cancellationTerms", label: string) => (
    <Field label={label} htmlFor={`event-${key}`} error={errors[key]}>
      <textarea id={`event-${key}`} value={form[key]} aria-invalid={Boolean(errors[key])} onChange={(event) => update(key, event.target.value)} className={TEXTAREA_CLASS} />
    </Field>
  );

  return (
    <form
      noValidate
      className="space-y-4"
      onSubmit={(event) => {
        event.preventDefault();
        save(true);
      }}
    >
      <PageHeader title={tournament ? `Edit ${tournament.title}` : "Create Tournament"} description="Players can see the event and register once you publish it.">
        <Link href={TURF_ROUTES.myTournaments} className={SECONDARY_BUTTON}>Cancel</Link>
        {!isPublished && <button type="button" onClick={() => save(false)} className={SECONDARY_BUTTON}>Save draft</button>}
        <button type="submit" className={PRIMARY_BUTTON}>{isPublished ? "Save changes" : "Publish"}</button>
      </PageHeader>

      <Panel title="Event">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Title" htmlFor="event-title" error={errors.title}>
            <input id="event-title" value={form.title} aria-invalid={Boolean(errors.title)} onChange={(event) => update("title", event.target.value)} className={INPUT_CLASS} />
          </Field>
          <Field label="Sport" htmlFor="event-sport">
            <select id="event-sport" value={form.sport} onChange={(event) => update("sport", event.target.value)} className={INPUT_CLASS}>
              {SPORTS.map((sport) => <option key={sport}>{sport}</option>)}
            </select>
          </Field>
          <div className="sm:col-span-2">{textArea("description", "Description")}</div>
        </div>
      </Panel>

      <div className="grid items-start gap-4 xl:grid-cols-2">
        <Panel title="Dates">
          <div className="grid gap-4 sm:grid-cols-2">
            {dateField("registrationOpens", "Registration opens")}
            {dateField("registrationCloses", "Registration closes")}
            {dateField("startsOn", "Event starts")}
            {dateField("endsOn", "Event ends")}
          </div>
        </Panel>

        <Panel title="Entries">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Places" htmlFor="event-capacity" error={errors.capacity}>
              <input id="event-capacity" type="number" min="2" value={capacity} aria-invalid={Boolean(errors.capacity)} onChange={(event) => setCapacity(event.target.value)} className={INPUT_CLASS} />
            </Field>
            <Field label="Entry fee per team (₹)" htmlFor="event-fee" error={errors.entryFee} hint={entries.length > 0 ? "Fixed, because teams have already registered." : "Enter 0 for a free event."}>
              <input id="event-fee" type="number" min="0" value={entryFee} disabled={entries.length > 0} aria-invalid={Boolean(errors.entryFee)} onChange={(event) => setEntryFee(event.target.value)} className={INPUT_CLASS} />
            </Field>
            <label className="flex cursor-pointer items-center gap-2.5 text-sm text-heading sm:col-span-2">
              <input type="checkbox" checked={form.approvalRequired} onChange={(event) => update("approvalRequired", event.target.checked)} className="size-4 accent-emerald" />
              I want to approve each entry before the team pays
            </label>
          </div>
        </Panel>
      </div>

      <Panel title="Booked grounds" note="Only confirmed tournament bookings appear here.">
        {linkable.length === 0 ? (
          <p className="text-sm text-secondary-text">
            No tournament bookings are free to link. <Link href={TURF_ROUTES.bookings} className="font-semibold text-(--accent) hover:underline">Record a booking</Link> for “My own tournament” first.
          </p>
        ) : (
          <div className="grid gap-2 md:grid-cols-2">
            {linkable.map((item) => (
              <label key={item.id} className="flex cursor-pointer items-start gap-3 rounded-xl border border-border bg-background p-3 has-checked:border-emerald">
                <input
                  type="checkbox"
                  checked={form.bookingIds.includes(item.id)}
                  onChange={(event) => update("bookingIds", event.target.checked ? [...form.bookingIds, item.id] : form.bookingIds.filter((id) => id !== item.id))}
                  className="mt-0.5 size-4 accent-emerald"
                />
                <span className="text-sm">
                  <span className="block font-semibold text-heading">{grounds.find((ground) => ground.id === item.groundId)?.name}, {formatDay(item.date)}</span>
                  <span className="text-xs text-secondary-text">{item.id}, {formatTime(item.startHour, item.hours)}</span>
                </span>
              </label>
            ))}
          </div>
        )}
        {errors.bookingIds && <p className="mt-2 text-xs font-medium text-(--danger)">{errors.bookingIds}</p>}
      </Panel>

      <Panel title="Rules">
        <div className="grid gap-4 lg:grid-cols-3">
          {textArea("eligibility", "Who can enter")}
          {textArea("rules", "Event rules")}
          {textArea("cancellationTerms", "Cancellation terms")}
        </div>
      </Panel>

      <Panel title="Photos" note="PNG, JPG or WebP, up to 5 MB each.">
        <PhotoPicker photos={form.photos} onChange={(photos) => update("photos", photos)} onError={notify} />
      </Panel>
    </form>
  );
}

"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import {
  EmptyState,
  Field,
  INPUT_CLASS,
  Notice,
  PageHeader,
  Panel,
  PhotoPicker,
  PRIMARY_BUTTON,
  SECONDARY_BUTTON,
  TEXTAREA_CLASS,
} from "@/components/PanelUI/PanelUI";
import { TURF_ROUTES } from "@/constants/routes";
import { createOpeningHours, DEMO_TODAY, SPORTS } from "@/content/TurfPanel/grounds";
import type { Ground, OpeningHours } from "@/content/TurfPanel/turf.types";
import { formatHour } from "@/lib/turfPanel";
import { useTurfData } from "@/app/TurfPanel/layout/TurfDataProvider";

const EMPTY_GROUND: Ground = {
  id: "",
  name: "",
  description: "",
  address: "",
  area: "",
  city: "",
  pincode: "",
  mapsUrl: "",
  sports: [],
  photos: [],
  rate: 0,
  peakRate: 0,
  hours: createOpeningHours(6, 22),
  approval: "Pending",
  published: false,
  submittedOn: DEMO_TODAY,
};

export default function GroundEditor() {
  const id = useSearchParams().get("id");
  const { bfcacheId } = useRouter();
  const { grounds } = useTurfData();
  const ground = grounds.find((item) => item.id === id);

  if (id && !ground) {
    return (
      <EmptyState title="Ground not found" text="It may have been added before the page was refreshed.">
        <Link href={TURF_ROUTES.myGrounds} className={SECONDARY_BUTTON}>Back to My Grounds</Link>
      </EmptyState>
    );
  }

  // Next.js keeps visited pages in memory. This key gives each new visit a fresh form.
  return <GroundForm key={`${id ?? "new"}-${bfcacheId}`} ground={ground} />;
}

function GroundForm({ ground }: { ground?: Ground }) {
  const router = useRouter();
  const { grounds, setGrounds, notify } = useTurfData();
  const [form, setForm] = useState(ground ?? EMPTY_GROUND);
  const [rate, setRate] = useState(ground ? String(ground.rate) : "");
  const [peakRate, setPeakRate] = useState(ground ? String(ground.peakRate) : "");
  const [errors, setErrors] = useState<Record<string, string>>({});

  const update = <K extends keyof Ground>(key: K, value: Ground[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => ({ ...prev, [key]: "" }));
  };

  const updateHours = (day: string, change: Partial<OpeningHours>) =>
    update("hours", form.hours.map((item) => (item.day === day ? { ...item, ...change } : item)));

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextErrors: Record<string, string> = {};
    if (!form.name.trim()) nextErrors.name = "Enter the ground name.";
    if (grounds.some((item) => item.id !== form.id && item.name.toLowerCase() === form.name.trim().toLowerCase())) {
      nextErrors.name = "You already have a ground with this name.";
    }
    if (!form.address.trim()) nextErrors.address = "Enter the address.";
    if (!form.area.trim()) nextErrors.area = "Enter the area.";
    if (!form.city.trim()) nextErrors.city = "Enter the city.";
    if (!/^\d{6}$/.test(form.pincode.trim())) nextErrors.pincode = "Enter a 6-digit pincode.";
    if (form.mapsUrl.trim() && !/^https:\/\//.test(form.mapsUrl.trim())) nextErrors.mapsUrl = "Paste a full link that starts with https://";
    if (form.sports.length === 0) nextErrors.sports = "Choose at least one sport.";
    if (form.photos.length === 0) nextErrors.photos = "Add at least one photo.";
    if (!(Number(rate) > 0)) nextErrors.rate = "Enter an hourly rate above ₹0.";
    if (!(Number(peakRate) > 0)) nextErrors.peakRate = "Enter an evening rate above ₹0.";
    if (form.hours.every((item) => item.closed)) nextErrors.hours = "Open the ground on at least one day.";
    if (form.hours.some((item) => !item.closed && item.close <= item.open)) nextErrors.hours = "Closing time must be after opening time.";
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      notify("Check the marked fields and submit again.");
      return;
    }

    const saved: Ground = {
      ...form,
      id: form.id || `ground-new-${grounds.length + 1}`,
      name: form.name.trim(),
      rate: Number(rate),
      peakRate: Number(peakRate),
      approval: "Pending",
      submittedOn: DEMO_TODAY,
      rejectionReason: undefined,
    };
    setGrounds((prev) => (ground ? prev.map((item) => (item.id === ground.id ? saved : item)) : [...prev, saved]));
    notify(`${saved.name} was sent to Admin for approval.`);
    router.push(TURF_ROUTES.myGrounds);
  };

  const textField = (key: "name" | "address" | "area" | "city" | "pincode" | "mapsUrl", label: string, className = "", hint?: string) => (
    <Field label={label} htmlFor={`ground-${key}`} error={errors[key]} hint={hint} className={className}>
      <input
        id={`ground-${key}`}
        value={form[key]}
        inputMode={key === "pincode" ? "numeric" : key === "mapsUrl" ? "url" : undefined}
        aria-invalid={Boolean(errors[key])}
        aria-describedby={errors[key] ? `ground-${key}-error` : undefined}
        onChange={(event) => update(key, event.target.value)}
        className={INPUT_CLASS}
      />
    </Field>
  );

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      <PageHeader
        title={ground ? `Edit ${ground.name}` : "Add Ground"}
        description={
          ground?.published
            ? "Admin reviews your changes. The ground stays bookable while you wait."
            : "Fill in the details, then submit the ground for publication approval."
        }
      >
        <Link href={TURF_ROUTES.myGrounds} className={SECONDARY_BUTTON}>Cancel</Link>
        <button type="submit" className={PRIMARY_BUTTON}>Submit for approval</button>
      </PageHeader>

      {ground?.approval === "Rejected" && (
        <Notice tone="error">
          <p className="font-semibold">Why Admin rejected it</p>
          <p className="mt-1">{ground.rejectionReason}</p>
        </Notice>
      )}

      <Panel title="Ground and location">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-6">
          {textField("name", "Ground name", "lg:col-span-3")}
          {textField("address", "Address", "lg:col-span-3")}
          {textField("area", "Area", "lg:col-span-2")}
          {textField("city", "City", "lg:col-span-2")}
          {textField("pincode", "Pincode", "lg:col-span-2")}
          {textField("mapsUrl", "Google Maps link", "sm:col-span-2 lg:col-span-6", "Players use this for directions. You can leave it empty.")}
          <Field label="Description" htmlFor="ground-description" className="sm:col-span-2 lg:col-span-6">
            <textarea
              id="ground-description"
              value={form.description}
              onChange={(event) => update("description", event.target.value)}
              className={TEXTAREA_CLASS}
            />
          </Field>
        </div>
      </Panel>

      <div className="grid gap-4 xl:grid-cols-2">
        <Panel title="Supported sports">
          <fieldset>
            <legend className="sr-only">Supported sports</legend>
            <div className="flex flex-wrap gap-2">
              {SPORTS.map((sport) => (
                <label
                  key={sport}
                  className="flex min-h-10 cursor-pointer items-center gap-2 rounded-xl border border-border bg-background px-3 text-sm text-heading has-checked:border-emerald"
                >
                  <input
                    type="checkbox"
                    checked={form.sports.includes(sport)}
                    onChange={(event) =>
                      update("sports", event.target.checked ? [...form.sports, sport] : form.sports.filter((item) => item !== sport))
                    }
                    className="size-4 accent-emerald"
                  />
                  {sport}
                </label>
              ))}
            </div>
            {errors.sports && <p className="mt-2 text-xs font-medium text-(--danger)">{errors.sports}</p>}
          </fieldset>
        </Panel>

        <Panel title="Hourly rates">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Before 6 PM (₹)" htmlFor="ground-rate" error={errors.rate}>
              <input id="ground-rate" type="number" min="1" value={rate} aria-invalid={Boolean(errors.rate)} onChange={(event) => setRate(event.target.value)} className={INPUT_CLASS} />
            </Field>
            <Field label="From 6 PM (₹)" htmlFor="ground-peak" error={errors.peakRate}>
              <input id="ground-peak" type="number" min="1" value={peakRate} aria-invalid={Boolean(errors.peakRate)} onChange={(event) => setPeakRate(event.target.value)} className={INPUT_CLASS} />
            </Field>
          </div>
          <p className="mt-3 text-xs text-secondary-text">You can change the price of a single slot later in Time Slots.</p>
        </Panel>
      </div>

      <Panel title="Photos" note="The first photo is the cover. PNG, JPG or WebP, up to 5 MB each.">
        <PhotoPicker photos={form.photos} onChange={(photos) => update("photos", photos)} onError={notify} />
        {errors.photos && <p className="mt-2 text-xs font-medium text-(--danger)">{errors.photos}</p>}
      </Panel>

      <Panel title="Opening hours" note="Players can book one-hour slots between these times.">
        <ul className="divide-y divide-border">
          {form.hours.map((item) => (
            <li key={item.day} className="flex flex-wrap items-center gap-x-4 gap-y-2 py-2.5">
              <label className="flex w-36 cursor-pointer items-center gap-2 text-sm font-medium text-heading">
                <input
                  type="checkbox"
                  checked={!item.closed}
                  onChange={(event) => updateHours(item.day, { closed: !event.target.checked })}
                  className="size-4 accent-emerald"
                />
                {item.day}
              </label>
              {item.closed ? (
                <span className="text-sm text-secondary-text">Closed</span>
              ) : (
                <div className="flex items-center gap-2">
                  <select aria-label={`${item.day} opening time`} value={item.open} onChange={(event) => updateHours(item.day, { open: Number(event.target.value) })} className={`${INPUT_CLASS} mt-0! w-28!`}>
                    {Array.from({ length: 24 }, (_, hour) => <option key={hour} value={hour}>{formatHour(hour)}</option>)}
                  </select>
                  <span className="text-sm text-secondary-text">to</span>
                  <select aria-label={`${item.day} closing time`} value={item.close} onChange={(event) => updateHours(item.day, { close: Number(event.target.value) })} className={`${INPUT_CLASS} mt-0! w-28!`}>
                    {Array.from({ length: 24 }, (_, hour) => <option key={hour + 1} value={hour + 1}>{formatHour(hour + 1)}</option>)}
                  </select>
                </div>
              )}
            </li>
          ))}
        </ul>
        {errors.hours && <p className="mt-2 text-xs font-medium text-(--danger)">{errors.hours}</p>}
      </Panel>
    </form>
  );
}

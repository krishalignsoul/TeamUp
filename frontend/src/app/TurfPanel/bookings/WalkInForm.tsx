"use client";

import { useState } from "react";
import { Field, INPUT_CLASS, Modal, Notice, PRIMARY_BUTTON, SECONDARY_BUTTON } from "@/components/PanelUI/PanelUI";
import { DEMO_TODAY } from "@/content/TurfPanel/grounds";
import type { Booking } from "@/content/TurfPanel/turf.types";
import { formatHour, formatMoney, formatTime, getDaySlots } from "@/lib/turfPanel";
import { PHONE_REGEX } from "@/lib/utils";
import { useTurfData } from "@/app/TurfPanel/layout/TurfDataProvider";

interface WalkInFormProps {
  groundId?: string;
  date?: string;
  startHour?: number;
  onClose: () => void;
}

export default function WalkInForm({ groundId, date = DEMO_TODAY, startHour, onClose }: WalkInFormProps) {
  const { business, grounds, bookings, setBookings, slotOverrides, policies, notify } = useTurfData();
  const published = grounds.filter((ground) => ground.published);
  const [form, setForm] = useState({
    kind: "customer",
    groundId: groundId ?? published[0]?.id ?? "",
    date,
    startHour: startHour === undefined ? "" : String(startHour),
    hours: 1,
    customer: "",
    contact: "",
    method: "Cash at turf",
  });
  const [error, setError] = useState("");

  const update = (change: Partial<typeof form>) => {
    setForm((prev) => ({ ...prev, ...change }));
    setError("");
  };

  const ground = published.find((item) => item.id === form.groundId);
  const openSlots =
    ground && form.date >= DEMO_TODAY
      ? getDaySlots(ground, form.date, slotOverrides, bookings).filter((slot) => slot.status === "Open")
      : [];
  const start = openSlots.find((slot) => String(slot.hour) === form.startHour);
  const run = start ? openSlots.filter((slot) => slot.hour >= start.hour).filter((slot, index) => slot.hour === start.hour + index) : [];
  const hours = Math.min(form.hours, Math.max(run.length, 1));
  const forTournament = form.kind === "tournament";
  const total = forTournament ? 0 : run.slice(0, hours).reduce((sum, slot) => sum + slot.price, 0);

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!ground || !start) return setError("Choose an open slot.");
    if (!forTournament && !form.customer.trim()) return setError("Enter the customer name.");
    if (!forTournament && !PHONE_REGEX.test(form.contact.trim())) return setError("Enter a valid contact number.");

    const booking: Booking = {
      id: `BK-${2200 + bookings.length}`,
      groundId: ground.id,
      date: form.date,
      startHour: start.hour,
      hours,
      customer: forTournament ? business.name : `Walk-in: ${form.customer.trim()}`,
      contact: forTournament ? business.phone : form.contact.trim(),
      channel: forTournament ? "Owner" : "Walk-in",
      purpose: forTournament ? "Tournament" : "Turf only",
      status: "Confirmed",
      subtotal: total,
      discount: 0,
      total,
      method: forTournament ? "No charge" : form.method,
      policyVersion: policies.find((item) => item.groundId === ground.id && item.status === "Approved")?.version ?? 1,
      bookedOn: DEMO_TODAY,
    };
    setBookings((prev) => [...prev, booking]);
    notify(`${booking.id} saved for ${ground.name}, ${formatTime(start.hour, hours)}.`);
    onClose();
  };

  return (
    <Modal title="Record Booking" onClose={onClose}>
      <form onSubmit={handleSubmit} noValidate className="grid gap-4 sm:grid-cols-2">
        <Field label="Booking for" htmlFor="walk-kind" className="sm:col-span-2">
          <select id="walk-kind" value={form.kind} onChange={(event) => update({ kind: event.target.value })} className={INPUT_CLASS}>
            <option value="customer">Walk-in customer</option>
            <option value="tournament">My own tournament</option>
          </select>
        </Field>
        <Field label="Ground" htmlFor="walk-ground">
          <select id="walk-ground" value={form.groundId} onChange={(event) => update({ groundId: event.target.value, startHour: "" })} className={INPUT_CLASS}>
            {published.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
          </select>
        </Field>
        <Field label="Date" htmlFor="walk-date">
          <input id="walk-date" type="date" min={DEMO_TODAY} value={form.date} onChange={(event) => update({ date: event.target.value, startHour: "" })} className={INPUT_CLASS} />
        </Field>
        <Field label="Start time" htmlFor="walk-start" hint={openSlots.length === 0 ? "No open slots on this date." : undefined}>
          <select id="walk-start" value={start ? form.startHour : ""} onChange={(event) => update({ startHour: event.target.value })} className={INPUT_CLASS}>
            <option value="">Choose a slot</option>
            {openSlots.map((slot) => <option key={slot.hour} value={slot.hour}>{formatHour(slot.hour)}</option>)}
          </select>
        </Field>
        <Field label="Duration" htmlFor="walk-hours">
          <select id="walk-hours" value={hours} disabled={!start} onChange={(event) => update({ hours: Number(event.target.value) })} className={INPUT_CLASS}>
            {(run.length ? run : [null]).map((_, index) => (
              <option key={index + 1} value={index + 1}>{index + 1} {index === 0 ? "hour" : "hours"}</option>
            ))}
          </select>
        </Field>
        {!forTournament && (
          <>
            <Field label="Customer name" htmlFor="walk-name">
              <input id="walk-name" value={form.customer} onChange={(event) => update({ customer: event.target.value })} className={INPUT_CLASS} />
            </Field>
            <Field label="Contact number" htmlFor="walk-contact">
              <input id="walk-contact" type="tel" value={form.contact} onChange={(event) => update({ contact: event.target.value })} className={INPUT_CLASS} />
            </Field>
            <Field label="Paid with" htmlFor="walk-method" className="sm:col-span-2">
              <select id="walk-method" value={form.method} onChange={(event) => update({ method: event.target.value })} className={INPUT_CLASS}>
                <option>Cash at turf</option>
                <option>UPI at turf</option>
              </select>
            </Field>
          </>
        )}

        {error && <div role="alert" className="sm:col-span-2"><Notice tone="error">{error}</Notice></div>}

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4 sm:col-span-2">
          <p className="text-sm text-secondary-text">
            Total <span className="text-base font-bold text-heading">{formatMoney(total)}</span>
          </p>
          <div className="flex gap-2">
            <button type="button" onClick={onClose} className={SECONDARY_BUTTON}>Cancel</button>
            <button type="submit" className={PRIMARY_BUTTON}>Save booking</button>
          </div>
        </div>
      </form>
    </Modal>
  );
}

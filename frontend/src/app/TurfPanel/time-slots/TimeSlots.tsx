"use client";

import Link from "next/link";
import { useState } from "react";
import {
  EmptyState,
  Field,
  INPUT_CLASS,
  Modal,
  PageHeader,
  Panel,
  PRIMARY_BUTTON,
  SECONDARY_BUTTON,
} from "@/components/PanelUI/PanelUI";
import { TURF_ROUTES } from "@/constants/routes";
import { DEMO_TODAY } from "@/content/TurfPanel/grounds";
import type { SlotOverride } from "@/content/TurfPanel/turf.types";
import { addDays, formatDay, formatHour, formatMoney, formatTime, getDaySlots, hasStarted, slotKey } from "@/lib/turfPanel";
import WalkInForm from "@/app/TurfPanel/bookings/WalkInForm";
import { useTurfData } from "@/app/TurfPanel/layout/TurfDataProvider";

export default function TimeSlots() {
  const { grounds, bookings, slotOverrides, setSlotOverrides, notify } = useTurfData();
  const published = grounds.filter((item) => item.published);
  const [groundId, setGroundId] = useState(published[0]?.id ?? "");
  const [date, setDate] = useState(DEMO_TODAY);
  const [selected, setSelected] = useState<number[]>([]);
  const [dialog, setDialog] = useState<"price" | "block" | "add" | "walk-in" | null>(null);

  const ground = published.find((item) => item.id === groundId);
  if (!ground) {
    return (
      <EmptyState title="No approved grounds yet" text="Time slots appear here once Admin approves a ground.">
        <Link href={TURF_ROUTES.myGrounds} className={SECONDARY_BUTTON}>My Grounds</Link>
      </EmptyState>
    );
  }

  const slots = getDaySlots(ground, date, slotOverrides, bookings);
  const chosen = slots.filter((slot) => selected.includes(slot.hour) && (slot.status === "Open" || slot.status === "Blocked"));
  const missingHours = Array.from({ length: 24 }, (_, hour) => hour).filter(
    (hour) => !slots.some((slot) => slot.hour === hour) && !hasStarted(date, hour),
  );

  const show = (nextGround: string, nextDate: string) => {
    if (!nextDate) return;
    setGroundId(nextGround);
    setDate(nextDate < DEMO_TODAY ? DEMO_TODAY : nextDate);
    setSelected([]);
  };

  const applyChange = (hours: number[], change: SlotOverride, message: string) => {
    setSlotOverrides((prev) => {
      const next = { ...prev };
      hours.forEach((hour) => {
        const key = slotKey(ground.id, date, hour);
        next[key] = { ...next[key], ...change };
      });
      return next;
    });
    setSelected([]);
    setDialog(null);
    notify(message);
  };

  const slotWord = chosen.length === 1 ? "slot" : "slots";

  return (
    <div className="space-y-4">
      <PageHeader title="Time Slots" description="Set prices, block hours and see who has booked. Booked slots cannot be changed.">
        <button type="button" onClick={() => setDialog("add")} className={SECONDARY_BUTTON}>Add time slot</button>
        <button type="button" onClick={() => setDialog("walk-in")} className={PRIMARY_BUTTON}>Record walk-in</button>
      </PageHeader>

      <Panel>
        <div className="flex flex-wrap items-end gap-3">
          <Field label="Ground" htmlFor="slot-ground" className="w-full sm:w-52">
            <select id="slot-ground" value={groundId} onChange={(event) => show(event.target.value, date)} className={INPUT_CLASS}>
              {published.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
            </select>
          </Field>
          <Field label="Date" htmlFor="slot-date" className="min-w-40 flex-1 sm:flex-none">
            <input id="slot-date" type="date" min={DEMO_TODAY} value={date} onChange={(event) => show(groundId, event.target.value)} className={INPUT_CLASS} />
          </Field>
          <div className="flex gap-2">
            <button type="button" disabled={date <= DEMO_TODAY} onClick={() => show(groundId, addDays(date, -1))} className={`${SECONDARY_BUTTON} h-10`}>Previous day</button>
            <button type="button" onClick={() => show(groundId, addDays(date, 1))} className={`${SECONDARY_BUTTON} h-10`}>Next day</button>
          </div>
        </div>
      </Panel>

      <Panel title={`${ground.name}, ${formatDay(date)}`} note="Choose open or blocked slots to change them. Open a booked slot to see the booking.">
        {slots.length === 0 ? (
          <EmptyState title="Closed on this day" text="Add a time slot to open the ground for part of the day." />
        ) : (
          <ul className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-4 2xl:grid-cols-6">
            {slots.map((slot) => {
              const booking = bookings.find((item) => item.id === slot.bookingId);
              const isSelected = chosen.some((item) => item.hour === slot.hour);
              const time = <span className="block text-sm font-semibold text-heading">{formatHour(slot.hour)}</span>;

              return (
                <li key={slot.hour} className="flex">
                  {booking ? (
                    <Link
                      href={`${TURF_ROUTES.bookingDetails}?id=${booking.id}`}
                      className="w-full rounded-xl border border-emerald bg-emerald/15 p-3 transition hover:border-bright-emerald focus-visible:outline-2 focus-visible:outline-emerald"
                    >
                      {time}
                      <span className="mt-1 block truncate text-xs font-medium text-heading">{booking.customer}</span>
                      <span className="block text-xs text-secondary-text">Booked, {booking.channel.toLowerCase()}</span>
                    </Link>
                  ) : (
                    <button
                      type="button"
                      disabled={slot.status === "Past"}
                      aria-pressed={isSelected}
                      onClick={() => setSelected((prev) => (prev.includes(slot.hour) ? prev.filter((hour) => hour !== slot.hour) : [...prev, slot.hour]))}
                      className={`w-full cursor-pointer rounded-xl border p-3 text-left transition focus-visible:outline-2 focus-visible:outline-emerald disabled:cursor-not-allowed disabled:opacity-50 ${
                        isSelected ? "border-bright-emerald ring-2 ring-bright-emerald/40" : "border-border enabled:hover:border-emerald"
                      } ${slot.status === "Blocked" ? "bg-warning/10" : "bg-background"}`}
                    >
                      {time}
                      <span className="mt-1 block text-xs font-medium text-heading">{formatMoney(slot.price)}</span>
                      <span className="block truncate text-xs text-secondary-text">
                        {slot.status === "Blocked" ? `Blocked: ${slot.reason}` : slot.status === "Past" ? "Time passed" : "Open"}
                      </span>
                    </button>
                  )}
                </li>
              );
            })}
          </ul>
        )}

        <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-border pt-4">
          <p className="mr-auto text-sm text-secondary-text">{chosen.length ? `${chosen.length} ${slotWord} selected` : "No slots selected"}</p>
          <button type="button" disabled={!chosen.length} onClick={() => setDialog("price")} className={SECONDARY_BUTTON}>Change price</button>
          <button type="button" disabled={!chosen.some((slot) => slot.status === "Open")} onClick={() => setDialog("block")} className={SECONDARY_BUTTON}>Block</button>
          <button
            type="button"
            disabled={!chosen.some((slot) => slot.status === "Blocked")}
            onClick={() => {
              const hours = chosen.filter((slot) => slot.status === "Blocked").map((slot) => slot.hour);
              applyChange(hours, { blocked: false, reason: undefined }, `${hours.length} ${hours.length === 1 ? "slot" : "slots"} opened again.`);
            }}
            className={SECONDARY_BUTTON}
          >
            Unblock
          </button>
        </div>
      </Panel>

      {dialog === "price" && (
        <ValueForm
          title="Change Price"
          label={`New price for ${chosen.length} ${slotWord} (₹)`}
          type="number"
          initial={String(chosen[0]?.price ?? "")}
          button="Save price"
          validate={(value) => (Number(value) > 0 ? "" : "Enter a price above ₹0.")}
          onSave={(value) => applyChange(chosen.map((slot) => slot.hour), { price: Number(value) }, `Price changed to ${formatMoney(Number(value))}.`)}
          onClose={() => setDialog(null)}
        />
      )}
      {dialog === "block" && (
        <ValueForm
          title="Block Slots"
          label="Reason"
          type="text"
          initial=""
          button="Block slots"
          validate={(value) => (value.trim() ? "" : "Enter a reason.")}
          onSave={(value) => {
            const hours = chosen.filter((slot) => slot.status === "Open").map((slot) => slot.hour);
            applyChange(hours, { blocked: true, reason: value.trim() }, `${hours.length} ${hours.length === 1 ? "slot" : "slots"} blocked.`);
          }}
          onClose={() => setDialog(null)}
        />
      )}
      {dialog === "add" && (
        <AddSlotForm
          hours={missingHours}
          price={ground.rate}
          dayLabel={formatDay(date)}
          onSave={(hour, price) => applyChange([hour], { added: true, blocked: false, price }, `${formatTime(hour, 1)} added on ${formatDay(date)}.`)}
          onClose={() => setDialog(null)}
        />
      )}
      {dialog === "walk-in" && (
        <WalkInForm
          groundId={ground.id}
          date={date}
          startHour={chosen.find((slot) => slot.status === "Open")?.hour}
          onClose={() => {
            setSelected([]);
            setDialog(null);
          }}
        />
      )}
    </div>
  );
}

interface ValueFormProps {
  title: string;
  label: string;
  type: "number" | "text";
  initial: string;
  button: string;
  validate: (value: string) => string;
  onSave: (value: string) => void;
  onClose: () => void;
}

function ValueForm({ title, label, type, initial, button, validate, onSave, onClose }: ValueFormProps) {
  const [value, setValue] = useState(initial);
  const [error, setError] = useState("");

  return (
    <Modal title={title} onClose={onClose}>
      <form
        noValidate
        className="space-y-4"
        onSubmit={(event) => {
          event.preventDefault();
          const message = validate(value);
          if (message) setError(message);
          else onSave(value);
        }}
      >
        <Field label={label} htmlFor="slot-value" error={error}>
          <input id="slot-value" type={type} value={value} aria-invalid={Boolean(error)} onChange={(event) => { setValue(event.target.value); setError(""); }} className={INPUT_CLASS} />
        </Field>
        <div className="flex justify-end gap-2">
          <button type="button" onClick={onClose} className={SECONDARY_BUTTON}>Cancel</button>
          <button type="submit" className={PRIMARY_BUTTON}>{button}</button>
        </div>
      </form>
    </Modal>
  );
}

function AddSlotForm({ hours, price, dayLabel, onSave, onClose }: { hours: number[]; price: number; dayLabel: string; onSave: (hour: number, price: number) => void; onClose: () => void }) {
  const [hour, setHour] = useState(hours[0] ?? 0);
  const [amount, setAmount] = useState(String(price));
  const [error, setError] = useState("");

  return (
    <Modal title="Add Time Slot" onClose={onClose}>
      {hours.length === 0 ? (
        <p className="text-sm text-body-text">Every hour left on {dayLabel} already has a slot.</p>
      ) : (
        <form
          noValidate
          className="space-y-4"
          onSubmit={(event) => {
            event.preventDefault();
            if (Number(amount) > 0) onSave(hour, Number(amount));
            else setError("Enter a price above ₹0.");
          }}
        >
          <p className="text-sm text-body-text">Opens one extra hour on {dayLabel} only. Change regular hours in the ground editor.</p>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Time" htmlFor="add-hour">
              <select id="add-hour" value={hour} onChange={(event) => setHour(Number(event.target.value))} className={INPUT_CLASS}>
                {hours.map((item) => <option key={item} value={item}>{formatTime(item, 1)}</option>)}
              </select>
            </Field>
            <Field label="Price (₹)" htmlFor="add-price" error={error}>
              <input id="add-price" type="number" min="1" value={amount} aria-invalid={Boolean(error)} onChange={(event) => { setAmount(event.target.value); setError(""); }} className={INPUT_CLASS} />
            </Field>
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={onClose} className={SECONDARY_BUTTON}>Cancel</button>
            <button type="submit" className={PRIMARY_BUTTON}>Add slot</button>
          </div>
        </form>
      )}
    </Modal>
  );
}

"use client";

import { useEffect, useRef } from "react";
import { BOOKING_DAYS } from "@/content/UserPanel/bookings";
import { DEMO_TODAY } from "@/content/TurfPanel/grounds";
import type { Slot } from "@/content/TurfPanel/turf.types";
import { addDays, formatDay, formatHour, formatMoney, weekdayOf } from "@/lib/turfPanel";
import styles from "./SlotStrip.module.css";

/** The colour of the sky at each hour, so the strip reads as one day from sunrise to night. */
const SKY: Record<number, string> = {
  5: "#2b4263", 6: "#d98a5e", 7: "#eebb86", 8: "#a9cde6", 9: "#8cc0e6", 10: "#79b5e4", 11: "#6dade2", 12: "#66a9e1", 13: "#68aae1", 14: "#71afe1",
  15: "#86b9de", 16: "#c3c3b4", 17: "#ee9a55", 18: "#a55a5e", 19: "#4b3f6b", 20: "#27305a", 21: "#1a2447", 22: "#131b38", 23: "#0d142b", 24: "#0b1124",
};

interface SlotStripProps {
  date: string;
  slots: Slot[];
  picked: number[];
  onDate: (date: string) => void;
  onPick: (hour: number) => void;
}

export default function SlotStrip({ date, slots, picked, onDate, onPick }: SlotStripProps) {
  const hoursRef = useRef<HTMLDivElement>(null);

  // Start at the first free hour when the strip is wider than the screen
  useEffect(() => {
    const strip = hoursRef.current;
    const first = strip?.querySelector<HTMLElement>("button:not(:disabled)");
    if (strip && first) strip.scrollLeft = first.offsetLeft - 16;
  }, [date]);

  return (
    <div className={styles.strip} data-touch>
      <div role="group" aria-label="Day" className={styles.days}>
        {Array.from({ length: BOOKING_DAYS }, (_, idx) => addDays(DEMO_TODAY, idx)).map((day, idx) => (
          <button key={day} type="button" aria-label={formatDay(day)} aria-pressed={day === date} onClick={() => onDate(day)} className={styles.day}>
            <span>{idx === 0 ? "Today" : weekdayOf(day).slice(0, 3)}</span>
            <strong>{Number(day.slice(8))}</strong>
          </button>
        ))}
      </div>
      <div ref={hoursRef} role="group" aria-label={`Hours on ${formatDay(date)}`} className={styles.hours}>
        {slots.length === 0 && <p className={styles.none}>Closed on this day</p>}
        {slots.map((slot) => (
          <button
            key={slot.hour}
            type="button"
            disabled={slot.status !== "Open"}
            aria-pressed={picked.includes(slot.hour)}
            aria-label={`${formatHour(slot.hour)}, ${slot.status === "Open" ? formatMoney(slot.price) : slot.status}`}
            onClick={() => onPick(slot.hour)}
            className={styles.hour}
            style={{ "--sky": SKY[slot.hour], "--sky-next": SKY[slot.hour + 1] ?? SKY[24] } as React.CSSProperties}
          >
            <strong>{formatHour(slot.hour).replace(":00", "")}</strong>
            <span>{slot.status === "Open" ? formatMoney(slot.price) : slot.status}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

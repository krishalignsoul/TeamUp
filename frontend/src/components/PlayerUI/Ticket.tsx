"use client";

import Link from "next/link";
import { StatusChip } from "@/components/PanelUI/PanelUI";
import { useUserData } from "@/app/UserPanel/layout/UserDataProvider";
import { USER_ROUTES } from "@/constants/routes";
import type { PlayerBooking } from "@/content/UserPanel/user.types";
import { formatDate, formatTime, getBookingStatus, weekdayOf } from "@/lib/turfPanel";
import styles from "./Ticket.module.css";

/** Follows the pointer a little, like a card held in the hand. */
const tilt = (event: React.PointerEvent<HTMLElement>) => {
  if (event.pointerType === "touch") return;
  const box = event.currentTarget.getBoundingClientRect();
  event.currentTarget.style.setProperty("--tilt-x", String((event.clientX - box.left) / box.width - 0.5));
  event.currentTarget.style.setProperty("--tilt-y", String((event.clientY - box.top) / box.height - 0.5));
};
const settle = (event: React.PointerEvent<HTMLElement>) => {
  event.currentTarget.style.removeProperty("--tilt-x");
  event.currentTarget.style.removeProperty("--tilt-y");
};
const TILT = { onPointerMove: tilt, onPointerLeave: settle };

function DateStub({ date }: { date: string }) {
  const [day, month] = formatDate(date).split(" ");
  return (
    <span className={styles.stub}>
      <span className={styles.month}>{month}</span>
      <span className={styles.day}>{day}</span>
      <span className={styles.weekday}>{weekdayOf(date)}</span>
    </span>
  );
}

/** A booking in the list. */
export function TicketLink({ booking }: { booking: PlayerBooking }) {
  const { venues } = useUserData();
  const venue = venues.find((item) => item.id === booking.groundId);
  const status = getBookingStatus(booking);

  return (
    <li className={styles.holder}>
      <Link href={`${USER_ROUTES.bookingDetails}?id=${booking.id}`} data-off={status !== "Confirmed" || undefined} className={styles.ticket} {...TILT}>
        <DateStub date={booking.date} />
        <span className={styles.main}>
          <span className={styles.venue}>{venue?.turfName}</span>
          <span className={styles.line}>{venue?.name}, {venue?.area}</span>
          <span className={styles.time}>{formatTime(booking.startHour, booking.hours)}</span>
          <span className={styles.row}>
            <StatusChip status={status} />
            {status === "Confirmed" && booking.plansMatch && !booking.matchId && <StatusChip status="Match not posted" />}
            {booking.matchTitle && <span className={styles.line}>{booking.matchTitle}</span>}
          </span>
        </span>
      </Link>
    </li>
  );
}

interface BigTicketProps {
  booking: PlayerBooking;
  isTurned: boolean;
  /** Printed on the back. */
  receipt: { label: string; value: string }[];
}

/** The ticket itself. It turns over to show the receipt. */
export function BigTicket({ booking, isTurned, receipt }: BigTicketProps) {
  const { venues } = useUserData();
  const venue = venues.find((item) => item.id === booking.groundId);

  return (
    <div className={`${styles.holder} ${styles.big}`}>
      <div className={styles.turner} data-turned={isTurned || undefined} {...TILT}>
        <div className={`${styles.ticket} ${styles.face}`} aria-hidden={isTurned} data-off={getBookingStatus(booking) !== "Confirmed" || undefined}>
          <DateStub date={booking.date} />
          <span className={styles.main}>
            <span className={styles.venue}>{venue?.turfName}</span>
            <span className={styles.line}>{venue?.name}, {venue?.address}</span>
            <span className={styles.time}>{formatTime(booking.startHour, booking.hours)}</span>
            <span className={styles.foot}>
              <span>{booking.customer}</span>
              <strong>{booking.id}</strong>
            </span>
          </span>
        </div>
        <div className={`${styles.ticket} ${styles.face} ${styles.back}`} aria-hidden={!isTurned}>
          <dl className={styles.receipt}>
            {receipt.map((item) => (
              <div key={item.label}>
                <dt>{item.label}</dt>
                <dd>{item.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </div>
  );
}

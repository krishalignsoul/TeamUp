"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import {
  DANGER_BUTTON,
  DetailList,
  EmptyState,
  Field,
  Modal,
  Notice,
  PageHeader,
  Panel,
  SECONDARY_BUTTON,
  StatusChip,
  TEXT_LINK,
  TEXTAREA_CLASS,
} from "@/components/PanelUI/PanelUI";
import { TURF_ROUTES } from "@/constants/routes";
import type { Booking } from "@/content/TurfPanel/turf.types";
import { downloadText, formatDate, formatDay, formatMoney, formatTime, getBookingStatus, hasStarted } from "@/lib/turfPanel";
import { useTurfData } from "@/app/TurfPanel/layout/TurfDataProvider";

export default function BookingDetails() {
  const id = useSearchParams().get("id");
  const { bookings, grounds, business, tournaments, earningRows } = useTurfData();
  const [cancelling, setCancelling] = useState(false);
  const booking = bookings.find((item) => item.id === id);

  if (!booking) {
    return (
      <EmptyState title="Booking not found" text="Open a booking from the list to see its details.">
        <Link href={TURF_ROUTES.bookings} className={SECONDARY_BUTTON}>All bookings</Link>
      </EmptyState>
    );
  }

  const ground = grounds.find((item) => item.id === booking.groundId);
  const tournament = tournaments.find((item) => item.bookingIds.includes(booking.id));
  const earning = earningRows.find((item) => item.id === booking.id);
  const status = getBookingStatus(booking);
  const canCancel = status === "Confirmed" && !hasStarted(booking.date, booking.startHour);

  const handleReceipt = () => {
    downloadText(
      `teamup-${booking.id}.txt`,
      [
        `${business.name} booking receipt (demo)`,
        "",
        `Booking: ${booking.id}`,
        `Customer: ${booking.customer}`,
        `Ground: ${ground?.name}`,
        `Date: ${formatDay(booking.date)}`,
        `Time: ${formatTime(booking.startHour, booking.hours)}`,
        `Slot price: ${formatMoney(booking.subtotal)}`,
        `Discount: ${formatMoney(booking.discount)}`,
        `Total: ${formatMoney(booking.total)}`,
        `Paid with: ${booking.method}`,
        `Status: ${status}`,
        ...(booking.refund ? [`Refund: ${formatMoney(booking.refund.amount)} (${booking.refund.status})`] : []),
      ].join("\n"),
    );
  };

  return (
    <div className="space-y-4">
      <Link href={TURF_ROUTES.bookings} className={TEXT_LINK}>← All bookings</Link>
      <PageHeader title={booking.id} description={`${ground?.name}, ${formatDay(booking.date)}, ${formatTime(booking.startHour, booking.hours)}`}>
        <button type="button" onClick={handleReceipt} className={SECONDARY_BUTTON}>Download receipt</button>
        {canCancel && <button type="button" onClick={() => setCancelling(true)} className={DANGER_BUTTON}>Cancel booking</button>}
      </PageHeader>

      {booking.status === "Cancelled" && (
        <Notice tone="warning">
          <p className="font-semibold">Cancelled by {booking.cancelledBy === "Customer" ? "the customer" : "you"}</p>
          <p className="mt-1">{booking.cancelReason}</p>
        </Notice>
      )}

      <div className="grid items-start gap-4 lg:grid-cols-2">
        <Panel title="Booking">
          <DetailList
            items={[
              { label: "Status", value: <StatusChip status={status} /> },
              { label: "Customer", value: booking.customer },
              { label: "Contact", value: booking.contact },
              { label: "Booked through", value: booking.channel },
              { label: "Booked on", value: formatDate(booking.bookedOn) },
              { label: "Booked for", value: booking.purpose },
              ...(booking.matchTitle ? [{ label: "Linked match", value: booking.matchTitle }] : []),
              ...(tournament
                ? [{ label: "Linked tournament", value: <Link href={`${TURF_ROUTES.manageTournament}?id=${tournament.id}`} className="text-(--accent) hover:underline">{tournament.title}</Link> }]
                : []),
              { label: "Policy version", value: `Version ${booking.policyVersion}` },
            ]}
          />
        </Panel>

        <div className="space-y-4">
          <Panel title="Payment">
            <DetailList
              items={[
                { label: "Slot price", value: formatMoney(booking.subtotal) },
                { label: booking.offerCode ? `Discount (${booking.offerCode})` : "Discount", value: booking.discount ? `−${formatMoney(booking.discount)}` : formatMoney(0) },
                { label: "Total paid", value: formatMoney(booking.total) },
                { label: "Paid with", value: booking.method },
              ]}
            />
          </Panel>

          {booking.refund && (
            <Panel title="Refund">
              <DetailList
                items={[
                  { label: "Amount", value: formatMoney(booking.refund.amount) },
                  { label: "Deducted", value: formatMoney(booking.total - booking.refund.amount) },
                  { label: "Status", value: <StatusChip status={booking.refund.status} /> },
                ]}
              />
            </Panel>
          )}

          {earning && earning.net > 0 && (
            <Panel title="Your earning" note={earning.status === "On hold" ? "Released after the booked slot ends." : undefined}>
              <DetailList
                items={[
                  { label: "TeamUp commission", value: formatMoney(earning.commission) },
                  { label: "Your share", value: formatMoney(earning.net) },
                  { label: "Status", value: <StatusChip status={earning.status} /> },
                ]}
              />
            </Panel>
          )}
        </div>
      </div>

      {cancelling && <CancelForm booking={booking} tournamentTitle={tournament?.status === "Published" ? tournament.title : undefined} onClose={() => setCancelling(false)} />}
    </div>
  );
}

function CancelForm({ booking, tournamentTitle, onClose }: { booking: Booking; tournamentTitle?: string; onClose: () => void }) {
  const { cancelBooking, notify } = useTurfData();
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!reason.trim()) return setError("Enter a reason for the customer.");
    cancelBooking(booking, reason.trim());
    notify(booking.total > 0 ? `${booking.id} cancelled. Full refund of ${formatMoney(booking.total)} started.` : `${booking.id} cancelled.`);
    onClose();
  };

  return (
    <Modal title={`Cancel ${booking.id}?`} onClose={onClose}>
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <ul className="list-disc space-y-1.5 pl-5 text-sm text-body-text">
          {booking.total > 0 && (
            <li>
              {booking.customer} gets a full refund of <strong className="text-heading">{formatMoney(booking.total)}</strong>{" "}
              {booking.channel === "Online" ? "in TeamUp coins." : "from you at the turf."}
            </li>
          )}
          <li>The slot opens again for other players.</li>
          {booking.matchTitle && <li>The match “{booking.matchTitle}” is cancelled and its players are refunded.</li>}
          {tournamentTitle && <li>The tournament “{tournamentTitle}” is cancelled and every paid entry is refunded.</li>}
        </ul>
        <Field label="Reason" htmlFor="cancel-reason" error={error}>
          <textarea id="cancel-reason" value={reason} aria-invalid={Boolean(error)} onChange={(event) => { setReason(event.target.value); setError(""); }} className={TEXTAREA_CLASS} />
        </Field>
        <div className="flex justify-end gap-2">
          <button type="button" onClick={onClose} className={SECONDARY_BUTTON}>Keep booking</button>
          <button type="submit" className={DANGER_BUTTON}>Cancel booking</button>
        </div>
      </form>
    </Modal>
  );
}

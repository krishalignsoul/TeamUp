"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { useUserData } from "@/app/UserPanel/layout/UserDataProvider";
import { StageHeader } from "@/components/GroundStage/GroundStage";
import { Block, KEY_BUTTON, LINE_BUTTON, NotFound, PageBody, STOP_BUTTON } from "@/components/PlayerUI/PlayerUI";
import { BigTicket } from "@/components/PlayerUI/Ticket";
import { DetailList, Field, Modal, Notice, StatusChip, TEXTAREA_CLASS } from "@/components/PanelUI/PanelUI";
import { USER_ROUTES } from "@/constants/routes";
import type { PlayerBooking } from "@/content/UserPanel/user.types";
import { getCategoryId } from "@/lib/sports";
import { downloadText, formatDate, formatDay, formatMoney, formatTime, getBookingStatus, hasStarted } from "@/lib/turfPanel";
import { getBookingRefund, venueTitle } from "@/lib/userPanel";

type Dialog = "cancel" | "turf-only" | null;

export default function BookingDetails() {
  const id = useSearchParams().get("id");
  const { bookings, matches, venues, makeTurfOnly, notify } = useUserData();
  const [isTurned, setIsTurned] = useState(false);
  const [dialog, setDialog] = useState<Dialog>(null);
  const booking = bookings.find((item) => item.id === id);
  if (!booking) return <NotFound what="Booking" href={USER_ROUTES.myBookings} label="My bookings" />;

  const venue = venues.find((item) => item.id === booking.groundId);
  const match = matches.find((item) => item.id === booking.matchId);
  const status = getBookingStatus(booking);
  const isAhead = status === "Confirmed" && !hasStarted(booking.date, booking.startHour);
  const needsAnswer = isAhead && booking.plansMatch && !booking.matchId;
  const receipt = [
    { label: "Slot price", value: formatMoney(booking.subtotal) },
    { label: "Total paid", value: formatMoney(booking.total) },
    { label: "Paid with", value: booking.method },
    { label: "Booked on", value: formatDate(booking.bookedOn) },
    ...(booking.refund ? [{ label: "Refunded in coins", value: formatMoney(booking.refund.amount) }] : []),
  ];

  const handleDownload = () =>
    downloadText(
      `teamup-${booking.id}.txt`,
      ["TeamUp booking receipt (demo)", "", `Booking: ${booking.id}`, `Player: ${booking.customer}`, `Ground: ${venueTitle(venue)}`, `Date: ${formatDay(booking.date)}`, `Time: ${formatTime(booking.startHour, booking.hours)}`, `Status: ${status}`, ...receipt.map((item) => `${item.label}: ${item.value}`)].join("\n"),
    );

  return (
    <>
      <StageHeader
        shot={{ view: "stand", sport: getCategoryId(match?.sport ?? venue?.sports[0] ?? ""), hour: booking.startHour + 0.5 }}
        above={<Link href={USER_ROUTES.myBookings}>← My bookings</Link>}
        title={status === "Confirmed" ? "The ground is yours" : status === "Cancelled" ? "Booking cancelled" : "Good game"}
        description={`${formatDay(booking.date)}, ${formatTime(booking.startHour, booking.hours)}`}
      />
      <PageBody>
        {needsAnswer && (
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-[#0b2a18] p-5 text-white">
            <div>
              <p className="text-lg font-bold">Do you still want to create a match?</p>
              <p className="mt-1 text-sm text-[#d6e6d9]">You said yes when you booked, but it is not posted yet.</p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link href={`${USER_ROUTES.matchEditor}?booking=${booking.id}`} className={KEY_BUTTON}>Create the match</Link>
              <button type="button" onClick={() => setDialog("turf-only")} className="min-h-11 cursor-pointer rounded-[10px] border-[1.5px] border-white px-5 text-[0.9375rem] font-bold hover:bg-white hover:text-[#0b1f14]">Keep the ground only</button>
            </div>
          </div>
        )}
        {status === "Cancelled" && <Notice tone="warning"><p className="font-semibold">Cancelled by {booking.cancelledBy === "Customer" ? "you" : "the turf"}</p><p className="mt-1">{booking.cancelReason}</p></Notice>}

        <div className="grid items-start gap-10 lg:grid-cols-[1.25fr_1fr]">
          <div>
            <BigTicket booking={booking} isTurned={isTurned} receipt={[{ label: "Receipt", value: booking.id }, ...receipt]} />
            <div className="mt-6 flex flex-wrap gap-3">
              <button type="button" aria-pressed={isTurned} onClick={() => setIsTurned((prev) => !prev)} className={LINE_BUTTON}>{isTurned ? "Show the ticket" : "Turn over for the receipt"}</button>
              <button type="button" onClick={handleDownload} className={LINE_BUTTON}>Download receipt</button>
              {venue && <a href={venue.mapsUrl} target="_blank" rel="noreferrer" className={LINE_BUTTON}>Directions<span className="sr-only"> in Google Maps, opens a new tab</span></a>}
            </div>
          </div>
          <div className="space-y-10">
            <Block title="Booking">
              <DetailList
                items={[
                  { label: "Status", value: <StatusChip status={status} /> },
                  { label: "Booked for", value: booking.purpose },
                  ...(match ? [{ label: "Match", value: <Link href={`${USER_ROUTES.manageMatch}?id=${match.id}`} className="text-(--accent) hover:underline">{match.title}</Link> }] : []),
                  { label: "Total paid", value: formatMoney(booking.total) },
                  ...(booking.refund ? [{ label: "Refund", value: `${formatMoney(booking.refund.amount)} in coins` }] : []),
                ]}
              />
              {isAhead && !booking.plansMatch && <Link href={`${USER_ROUTES.matchEditor}?booking=${booking.id}`} className={`${LINE_BUTTON} mt-4`}>Create a match from this booking</Link>}
            </Block>
            {isAhead && venue && (
              <Block title="Cancel this booking" note={`You would get ${formatMoney(getBookingRefund(booking, venue).amount)} back if you cancel now.`}>
                <DetailList
                  items={venue.cancellationRules.map((rule, idx, rules) => ({
                    label: rule.hoursBefore > 0 ? `${rule.hoursBefore} hours or more before` : `Less than ${rules[idx - 1]?.hoursBefore ?? 1} hours before`,
                    value: rule.refundPercent ? `${rule.refundPercent}% back` : "No refund",
                  }))}
                />
                <button type="button" onClick={() => setDialog("cancel")} className={`${STOP_BUTTON} mt-4`}>Cancel booking</button>
              </Block>
            )}
          </div>
        </div>
      </PageBody>

      {dialog === "cancel" && <CancelDialog booking={booking} onClose={() => setDialog(null)} />}
      {dialog === "turf-only" && (
        <Modal title="Keep the ground without a match?" onClose={() => setDialog(null)}>
          <p className="text-sm text-body-text">Your slot and payment stay the same. The booking changes to turf only, and TeamUp emails you to confirm. You can still create a match later.</p>
          <div className="mt-5 flex flex-wrap justify-end gap-3">
            <button type="button" onClick={() => setDialog(null)} className={LINE_BUTTON}>Go back</button>
            <button type="button" onClick={() => { makeTurfOnly(booking.id); notify(`${booking.id} is now a turf only booking.`); setDialog(null); }} className={KEY_BUTTON}>Yes, turf only</button>
          </div>
        </Modal>
      )}
    </>
  );
}

function CancelDialog({ booking, onClose }: { booking: PlayerBooking; onClose: () => void }) {
  const { venues, matches, cancelBooking, notify } = useUserData();
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");
  const { amount, percent } = getBookingRefund(booking, venues.find((item) => item.id === booking.groundId));
  const match = matches.find((item) => item.id === booking.matchId && item.status === "Open");

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!reason.trim()) return setError("Tell the turf why you are cancelling.");
    cancelBooking(booking, reason.trim());
    notify(amount > 0 ? `${booking.id} cancelled. ${amount.toLocaleString("en-IN")} coins are in your wallet.` : `${booking.id} cancelled. No refund was due.`);
    onClose();
  };

  return (
    <Modal title={`Cancel ${booking.id}?`} onClose={onClose}>
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <ul className="list-disc space-y-1.5 pl-5 text-sm text-body-text">
          <li>You get back <strong className="text-heading">{formatMoney(amount)}</strong> of {formatMoney(booking.total)} ({percent}%), in coins.</li>
          {match && <li>Your match “{match.title}” is cancelled too, and every player gets a full refund.</li>}
          <li>The slot opens again for other players.</li>
        </ul>
        <Field label="Reason" htmlFor="booking-reason" error={error}>
          <textarea id="booking-reason" value={reason} aria-invalid={Boolean(error)} onChange={(event) => { setReason(event.target.value); setError(""); }} className={TEXTAREA_CLASS} />
        </Field>
        <div className="flex flex-wrap justify-end gap-3">
          <button type="button" onClick={onClose} className={LINE_BUTTON}>Keep booking</button>
          <button type="submit" className={STOP_BUTTON}>Cancel booking</button>
        </div>
      </form>
    </Modal>
  );
}

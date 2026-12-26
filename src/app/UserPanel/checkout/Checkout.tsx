"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { useUserData } from "@/app/UserPanel/layout/UserDataProvider";
import { StageHeader } from "@/components/GroundStage/GroundStage";
import PaymentForm from "@/components/PlayerUI/PaymentForm";
import { Block, KEY_BUTTON, NotFound, PageBody } from "@/components/PlayerUI/PlayerUI";
import { DetailList, Notice } from "@/components/PanelUI/PanelUI";
import { USER_ROUTES } from "@/constants/routes";
import { BOOKING_DAYS, HOLD_MINUTES, MAXIMUM_HOURS } from "@/content/UserPanel/bookings";
import { DEMO_TODAY } from "@/content/TurfPanel/grounds";
import { getCategoryId } from "@/lib/sports";
import { addDays, formatDay, formatMoney, formatTime } from "@/lib/turfPanel";
import { getVenueSlots, venueTitle } from "@/lib/userPanel";

const PLANS = [
  { value: true, title: "Yes, I will create a match", text: "Other players can ask to join. You post it after paying." },
  { value: false, title: "No, just the ground", text: "Only you and your group play." },
];

export default function Checkout() {
  const query = useSearchParams().toString();
  // A new slot gets a fresh page and a fresh hold
  return <CheckoutPage key={query} />;
}

function CheckoutPage() {
  const params = useSearchParams();
  const router = useRouter();
  const { venues, takenSlots, placeBooking, notify } = useUserData();
  const [plansMatch, setPlansMatch] = useState<boolean | null>(null);
  const [left, setLeft] = useState(HOLD_MINUTES * 60);
  const [bookingId, setBookingId] = useState("");

  const venue = venues.find((item) => item.id === params.get("ground"));
  const date = params.get("date") ?? "";
  const startHour = Number(params.get("hour"));
  const hours = Number(params.get("hours"));
  const isValid = Boolean(venue) && /^\d{4}-\d\d-\d\d$/.test(date) && date >= DEMO_TODAY && date < addDays(DEMO_TODAY, BOOKING_DAYS) && Number.isInteger(startHour) && Number.isInteger(hours) && hours > 0 && hours <= MAXIMUM_HOURS;

  useEffect(() => {
    const end = Date.now() + HOLD_MINUTES * 60000;
    const timer = window.setInterval(() => setLeft(Math.max(Math.ceil((end - Date.now()) / 1000), 0)), 1000);
    return () => window.clearInterval(timer);
  }, []);

  if (!venue || !isValid) return <NotFound what="Slot" href={USER_ROUTES.turfs} label="Choose a ground" />;

  const slots = getVenueSlots(venue, date, takenSlots).filter((slot) => slot.hour >= startHour && slot.hour < startHour + hours);
  const isFree = slots.length === hours && slots.every((slot) => slot.status === "Open");
  const total = slots.reduce((sum, slot) => sum + slot.price, 0);
  const back = `${USER_ROUTES.turfDetails}?id=${venue.id}`;
  const hasTime = left > 0;

  if (!bookingId && (!isFree || !hasTime)) {
    return (
      <>
        <StageHeader shot={{ view: "goal", sport: getCategoryId(venue.sports[0]), hour: startHour }} title={hasTime ? "This slot is taken" : "Your hold ended"} description={hasTime ? "Someone else has this hour, or it has already started." : "The slot is open to everyone again. You were not charged."}>
          <Link href={back} className={KEY_BUTTON}>Choose another hour</Link>
        </StageHeader>
        <PageBody><p className="text-sm text-secondary-text">{venueTitle(venue)}</p></PageBody>
      </>
    );
  }

  return (
    <>
      <StageHeader
        shot={{ view: "goal", sport: getCategoryId(venue.sports[0]), hour: startHour + 0.5 }}
        above={<Link href={back}>← Change the hour</Link>}
        title={formatTime(startHour, hours)}
        description={`${formatDay(date)}, ${venueTitle(venue)}`}
      />
      <PageBody>
        <div className="grid items-start gap-10 lg:grid-cols-[1.3fr_1fr]">
          <div className="space-y-10">
            <fieldset>
              <legend className="text-xl font-bold tracking-tight text-heading">Will you create a match for this slot?</legend>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {PLANS.map((plan) => (
                  <label key={plan.title} className="flex cursor-pointer items-start gap-3 rounded-2xl border-[1.5px] border-border bg-card p-4 has-checked:border-[#65a30d] has-checked:bg-[#a3e635]/12">
                    <input type="radio" name="plan" checked={plansMatch === plan.value} onChange={() => setPlansMatch(plan.value)} className="mt-1 size-4 accent-[#4d7c0f]" />
                    <span>
                      <span className="block font-bold text-heading">{plan.title}</span>
                      <span className="mt-0.5 block text-sm text-secondary-text">{plan.text}</span>
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>
            <Block title="If you cancel" note="These terms stay with this booking, even if the turf changes them later.">
              <DetailList
                items={venue.cancellationRules.map((rule, idx, rules) => ({
                  label: rule.hoursBefore > 0 ? `${rule.hoursBefore} hours or more before` : `Less than ${rules[idx - 1]?.hoursBefore ?? 1} hours before`,
                  value: rule.refundPercent ? `${formatMoney(Math.round((total * rule.refundPercent) / 100))} back in coins` : "No refund",
                }))}
              />
            </Block>
          </div>

          <div className="space-y-5 rounded-2xl border border-border bg-card p-5">
            <p className="flex items-baseline justify-between gap-4 text-sm text-secondary-text">
              We hold this slot for you
              <span role="timer" className={`text-2xl font-bold tabular-nums ${left < 60 ? "text-(--danger)" : "text-heading"}`}>
                {Math.floor(left / 60)}:{String(left % 60).padStart(2, "0")}
              </span>
            </p>
            <DetailList items={[...slots.map((slot) => ({ label: formatTime(slot.hour, 1), value: formatMoney(slot.price) })), { label: "Total", value: formatMoney(total) }]} />
            {plansMatch === null && <Notice>Answer the match question to continue.</Notice>}
            <PaymentForm
              amount={total}
              label="Pay"
              disabled={plansMatch === null}
              onPaid={(method) => {
                const id = placeBooking({ groundId: venue.id, date, startHour, hours, total, plansMatch: Boolean(plansMatch) }, method);
                setBookingId(id);
                notify(`Booking ${id} is confirmed.`);
                router.push(`${USER_ROUTES.bookingDetails}?id=${id}`);
              }}
            />
          </div>
        </div>
      </PageBody>
    </>
  );
}

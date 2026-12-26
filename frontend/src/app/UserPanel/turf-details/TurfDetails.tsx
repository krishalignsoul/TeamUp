"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { useUserData } from "@/app/UserPanel/layout/UserDataProvider";
import { StageHeader } from "@/components/GroundStage/GroundStage";
import { Block, KEY_BUTTON, LINE_BUTTON, NotFound, PageBody } from "@/components/PlayerUI/PlayerUI";
import { DetailList } from "@/components/PanelUI/PanelUI";
import { USER_ROUTES } from "@/constants/routes";
import { DEMO_HOUR, DEMO_TODAY } from "@/content/TurfPanel/grounds";
import { MAXIMUM_HOURS } from "@/content/UserPanel/bookings";
import type { Venue } from "@/content/UserPanel/user.types";
import { getCategoryId } from "@/lib/sports";
import { formatDate, formatDay, formatHour, formatMoney, formatTime } from "@/lib/turfPanel";
import { getVenueSlots } from "@/lib/userPanel";
import SlotStrip from "./SlotStrip";

export default function TurfDetails() {
  const id = useSearchParams().get("id");
  const { venues } = useUserData();
  const venue = venues.find((item) => item.id === id);
  if (!venue) return <NotFound what="Ground" href={USER_ROUTES.turfs} label="All grounds" />;
  return <GroundPage key={venue.id} venue={venue} />;
}

function GroundPage({ venue }: { venue: Venue }) {
  const router = useRouter();
  const { takenSlots } = useUserData();
  const [sport, setSport] = useState(venue.sports[0]);
  const [date, setDate] = useState(DEMO_TODAY);
  const [picked, setPicked] = useState<number[]>([]);
  const [message, setMessage] = useState("");

  const slots = getVenueSlots(venue, date, takenSlots);
  const total = slots.filter((slot) => picked.includes(slot.hour)).reduce((sum, slot) => sum + slot.price, 0);
  const start = Math.min(...picked);

  const handlePick = (hour: number) => {
    setMessage("");
    if (picked.includes(hour)) {
      // Only an hour at either end can be dropped, so the booking stays in one piece
      return setPicked(hour === start || hour === Math.max(...picked) ? picked.filter((item) => item !== hour) : [hour]);
    }
    const isNext = picked.length > 0 && (hour === start - 1 || hour === Math.max(...picked) + 1);
    if (isNext && picked.length >= MAXIMUM_HOURS) return setMessage(`You can book up to ${MAXIMUM_HOURS} hours at a time.`);
    setPicked(isNext ? [...picked, hour] : [hour]);
  };

  const handleContinue = () => {
    if (picked.length === 0) return setMessage("Choose an hour first.");
    router.push(`${USER_ROUTES.checkout}?ground=${venue.id}&date=${date}&hour=${start}&hours=${picked.length}`);
  };

  return (
    <>
      <StageHeader
        size="tall"
        shot={{ view: "stand", sport: getCategoryId(sport), hour: picked.length ? start + 0.5 : DEMO_HOUR }}
        above={<Link href={USER_ROUTES.turfs}>← All grounds</Link>}
        title={`${venue.turfName}, ${venue.name}`}
        description={`${venue.area}, ${venue.city}. Choose an hour and see the ground in that light.`}
        foot={<SlotStrip date={date} slots={slots} picked={picked} onDate={(next) => { setDate(next); setPicked([]); setMessage(""); }} onPick={handlePick} />}
      >
        {venue.sports.length > 1 &&
          venue.sports.map((item) => (
            <button
              key={item}
              type="button"
              aria-pressed={sport === item}
              onClick={() => setSport(item)}
              className={`min-h-9 cursor-pointer rounded-lg px-3.5 text-sm font-semibold outline-none focus-visible:outline-3 focus-visible:outline-[#d9f99d] ${sport === item ? "bg-white text-[#0b1f14]" : "bg-[#06130c]/60 text-white hover:bg-[#06130c]"}`}
            >
              {item}
            </button>
          ))}
      </StageHeader>

      <PageBody>
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-border bg-card p-4 sm:p-5">
          <div aria-live="polite">
            <p className="text-lg font-bold text-heading">{picked.length ? formatTime(start, picked.length) : "No hour chosen yet"}</p>
            <p className={`text-sm ${message ? "font-semibold text-(--danger)" : "text-secondary-text"}`}>
              {message || (picked.length ? `${formatDay(date)}. Press the hour next to it to play longer.` : `${formatDay(date)}. Free hours are on the strip above.`)}
            </p>
          </div>
          <div className="flex items-center gap-5">
            {picked.length > 0 && <p className="text-2xl font-bold text-heading">{formatMoney(total)}</p>}
            <button type="button" onClick={handleContinue} className={KEY_BUTTON}>Continue to payment</button>
          </div>
        </div>

        <div className="grid gap-10 lg:grid-cols-[1.4fr_1fr]">
          <Block title="Photos">
            <div className={`grid gap-3 ${venue.photos.length > 1 ? "sm:grid-cols-2" : ""}`}>
              {venue.photos.map((photo, idx) => (
                <div key={photo} className="relative aspect-[16/10] overflow-hidden rounded-2xl">
                  <Image src={photo} alt={`${venue.turfName}, photo ${idx + 1}`} fill sizes="(max-width: 1024px) 100vw, 640px" className="object-cover" />
                </div>
              ))}
            </div>
            <p className="mt-4 max-w-[62ch] text-base text-body-text">{venue.description}</p>
          </Block>

          <div className="space-y-10">
            <Block title="Rates and location" action={<a href={venue.mapsUrl} target="_blank" rel="noreferrer" className={LINE_BUTTON}>Get directions<span className="sr-only"> in Google Maps, opens a new tab</span></a>}>
              <DetailList
                items={[
                  { label: "Before 6 PM", value: `${formatMoney(venue.rate)} an hour` },
                  { label: "From 6 PM", value: `${formatMoney(venue.peakRate)} an hour` },
                  { label: "Open", value: `${formatHour(venue.hours[0].open)} to ${formatHour(venue.hours[0].close)}` },
                  { label: "Address", value: `${venue.address}, ${venue.area}, ${venue.city}` },
                ]}
              />
            </Block>
            <Block title="If you cancel">
              <DetailList
                items={venue.cancellationRules.map((rule, idx, rules) => ({
                  label: rule.hoursBefore > 0 ? `${rule.hoursBefore} hours or more before` : `Less than ${rules[idx - 1]?.hoursBefore ?? 1} hours before`,
                  value: rule.refundPercent ? `${rule.refundPercent}% back` : "No refund",
                }))}
              />
              {venue.terms && <p className="mt-3 text-sm text-secondary-text">{venue.terms}</p>}
            </Block>
            <Block title="Past tournaments">
              {venue.pastTournaments.length === 0 ? (
                <p className="text-sm text-secondary-text">None played here yet.</p>
              ) : (
                <DetailList items={venue.pastTournaments.map((item) => ({ label: item.title, value: item.winner ? `Won by ${item.winner}` : formatDate(item.date) }))} />
              )}
            </Block>
          </div>
        </div>
      </PageBody>
    </>
  );
}

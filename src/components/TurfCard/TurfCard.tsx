import Image from "next/image";
import Link from "next/link";
import { ROUTES } from "@/constants/routes";
import { listingLabels } from "@/content/LandingPanel/Home/listings";
import type { PublicTurf } from "@/content/LandingPanel/landing.types";
import { formatShortDay } from "@/lib/sports";
import { formatHour, formatMoney } from "@/lib/turfPanel";

export default function TurfCard({ turf }: { turf: PublicTurf }) {
  const nextSlot = turf.openSlots?.[0];

  return (
    <article className="group relative flex h-full flex-col">
      <div className="relative aspect-[4/3] overflow-hidden rounded-[24px] bg-[#0b1f14]">
        <Image
          src={turf.photo}
          alt=""
          fill
          sizes="(max-width: 640px) 85vw, 400px"
          className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06] motion-reduce:transition-none"
        />
        <p className="absolute bottom-3 left-3 rounded-full bg-[#0b1f14] px-3.5 py-1.5 text-sm font-semibold text-white">
          {formatMoney(turf.hourlyRate)} <span className="font-normal text-[#ccd7ce]">{listingLabels.perHour}</span>
        </p>
      </div>
      <div className="flex flex-1 flex-col px-1 pt-5">
        <div className="flex items-start justify-between gap-4">
          <h3 className="text-balance text-lg font-bold leading-snug text-[#0f1a14]">
            {/* The whole card is the link */}
            <Link
              href={ROUTES.turfDetails(turf.id)}
              className="outline-none after:absolute after:inset-0 after:rounded-[24px] focus-visible:after:ring-2 focus-visible:after:ring-[#16a34a] focus-visible:after:ring-offset-4"
            >
              {turf.name}
            </Link>
          </h3>
          {turf.rating !== undefined && (
            <p className="shrink-0 text-sm font-semibold text-[#0f1a14]">
              <span aria-hidden="true">★</span> {turf.rating.toFixed(1)}{" "}
              <span className="font-normal text-[#4b6355]">({turf.reviewCount})</span>
            </p>
          )}
        </div>
        <p className="mt-1 text-sm text-[#4b6355]">
          {turf.area}, {turf.city}
        </p>
        <p className="mt-3 text-sm text-[#0f1a14]">{turf.sports.join(", ")}</p>
        {nextSlot && (
          <p className="mt-1 text-sm font-medium text-[#15803d]">
            {listingLabels.nextSlot} {formatShortDay(nextSlot.date)}, {formatHour(nextSlot.hour)}
          </p>
        )}
        <span className="mt-auto pt-4 text-sm font-semibold text-[#0f1a14] underline decoration-[#a3e635] decoration-2 underline-offset-4 transition-colors group-hover:text-[#15803d]">
          {listingLabels.viewDetails}
        </span>
      </div>
    </article>
  );
}

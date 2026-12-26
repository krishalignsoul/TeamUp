import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { EyeButton } from "@/components/Button/EyeButton";
import { ROUTES } from "@/constants/routes";
import { listingLabels, turfsPage } from "@/content/LandingPanel/Home/listings";
import { getTurfs, getUpcomingMatches, SHOWS_DEMO_RECORDS } from "@/lib/landingPanel";
import { formatShortDay, openPlaces } from "@/lib/sports";
import { formatHour, formatMoney } from "@/lib/turfPanel";

export default async function TurfDetails({ params }: Pick<PageProps<"/LandingPanel/turfs/[id]">, "params">) {
  const [{ id }, turfs, allMatches] = await Promise.all([params, getTurfs(), getUpcomingMatches()]);
  const turf = turfs.find((item) => item.id === id);
  if (!turf) notFound();

  const matches = allMatches.filter((match) => match.turfId === turf.id);
  const slots = turf.openSlots ?? [];
  const days = [...new Set(slots.map((slot) => slot.date))];
  const facts = [
    { label: turfsPage.rate, value: `${turfsPage.from} ${formatMoney(turf.hourlyRate)}` },
    { label: turfsPage.sports, value: turf.sports.join(", ") },
    { label: turfsPage.address, value: turf.address },
    ...(turf.rating === undefined
      ? []
      : [{ label: turfsPage.rating, value: `${turf.rating.toFixed(1)} from ${turf.reviewCount} ${turfsPage.reviews}` }]),
  ];

  return (
    <article className="mx-auto max-w-6xl px-5 pb-24 pt-14 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Link
          href={ROUTES.turfs}
          className="py-1 text-sm font-semibold text-[#15803d] underline decoration-[#15803d]/40 underline-offset-4 hover:decoration-[#15803d]"
        >
          {turfsPage.back}
        </Link>
        {SHOWS_DEMO_RECORDS && (
          <span className="rounded-full border border-[#c9d3cc] px-3 py-1 text-xs font-medium text-[#4b6355]">{listingLabels.demo}</span>
        )}
      </div>

      <h1 className="mt-6 max-w-[18ch] text-balance text-4xl font-medium leading-none tracking-[-.05em] text-[#0f1a14] md:text-6xl">
        {turf.name}
      </h1>
      <p className="mt-4 text-base text-[#4b6355]">
        {turf.area}, {turf.city}
      </p>

      <div className="relative mt-8 aspect-[4/3] overflow-hidden rounded-[28px] bg-[#0b1f14] sm:aspect-[21/9]">
        <Image src={turf.photo} alt={turf.name} fill preload sizes="(max-width: 1152px) 100vw, 1088px" className="object-cover" />
      </div>

      <div className="mt-12 grid gap-12 lg:grid-cols-[1.6fr_1fr] lg:gap-16">
        <div className="space-y-12">
          <p className="max-w-[60ch] text-lg leading-relaxed text-[#0f1a14]">{turf.description}</p>

          <section>
            <h2 className="text-2xl font-bold text-[#0f1a14]">{turfsPage.slotsTitle}</h2>
            {days.length === 0 && <p className="mt-3 text-base text-[#4b6355]">{turfsPage.slotsNone}</p>}
            {days.map((day) => (
              <div key={day} className="mt-5">
                <h3 className="text-sm font-bold text-[#0f1a14]">{formatShortDay(day)}</h3>
                <ul className="mt-2 flex flex-wrap gap-2">
                  {slots
                    .filter((slot) => slot.date === day)
                    .map((slot) => (
                      <li key={slot.hour} className="rounded-xl bg-[#e8f8ee] px-3 py-2 text-sm text-[#0f1a14]">
                        {formatHour(slot.hour)} <span className="text-[#4b6355]">{formatMoney(slot.price)}</span>
                      </li>
                    ))}
                </ul>
              </div>
            ))}
          </section>

          <section>
            <h2 className="text-2xl font-bold text-[#0f1a14]">{turfsPage.matchesTitle}</h2>
            {matches.length === 0 && <p className="mt-3 text-base text-[#4b6355]">{turfsPage.matchesNone}</p>}
            <ul className="mt-4 divide-y divide-[#d5e0d9]">
              {matches.map((match) => (
                <li key={match.id} className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 py-4">
                  <div>
                    <h3 className="text-base font-bold text-[#0f1a14]">{match.title}</h3>
                    <p className="text-sm text-[#4b6355]">
                      {formatShortDay(match.date)}, {formatHour(match.startHour)}
                    </p>
                  </div>
                  <p className="text-sm font-medium text-[#0f1a14]">
                    {openPlaces(match)} of {match.capacity} {turfsPage.placesOpen}
                  </p>
                </li>
              ))}
            </ul>
          </section>
        </div>

        <aside className="self-start rounded-[28px] bg-[#0b1f14] p-7 text-[#f5f4ee] lg:sticky lg:top-28">
          <dl className="space-y-4">
            {facts.map((fact) => (
              <div key={fact.label}>
                <dt className="text-sm text-[#ccd7ce]">{fact.label}</dt>
                <dd className="mt-0.5 text-base font-bold">{fact.value}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-7 border-t border-white/20 pt-6">
            <h2 className="text-lg font-bold text-[#f5f4ee]">{turfsPage.bookingTitle}</h2>
            <p className="mt-2 text-sm leading-relaxed text-[#ccd7ce]">{turfsPage.bookingDescription}</p>
            <p className="mt-3 text-sm leading-relaxed text-[#ccd7ce]">{turfsPage.bookingNote}</p>
            <EyeButton label={turfsPage.signup} href={ROUTES.signup} className="mt-5" />
          </div>
        </aside>
      </div>
    </article>
  );
}

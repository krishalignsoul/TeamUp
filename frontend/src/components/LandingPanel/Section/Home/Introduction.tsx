import Link from "next/link";
import { LANDING_ROUTES } from "@/constants/LandingPanel";

const FEATURE_MILESTONES = [
  {
    id: "turfs",
    eyebrow: "01 • VENUES & TURFS",
    title: "Find & Book Turfs",
    description:
      "Compare nearby football, box cricket, and badminton venues with clear hourly rates, lighting, and facility details before you step out.",
    cta: "View Turfs",
    href: LANDING_ROUTES.TURF_BOOKING,
  },
  {
    id: "matches",
    eyebrow: "02 • OPEN GAMES",
    title: "Join Open Matches",
    description:
      "Short on players for tonight's game? Browse open matches filtered by sport, timing, and skill level to fill spots effortlessly.",
    cta: "View Matches",
    href: LANDING_ROUTES.RECENT_MATCHES,
  },
  {
    id: "tournaments",
    eyebrow: "03 • COMPETITIVE PLAY",
    title: "Compete in Tournaments",
    description:
      "Discover neighborhood knockout cups and weekend leagues with transparent entry fees, schedules, and prize pools.",
    cta: "See Tournaments",
    href: LANDING_ROUTES.TOURNAMENTS,
  },
  {
    id: "squad",
    eyebrow: "04 • SQUAD COORDINATION",
    title: "Play With Your Squad",
    description:
      "Invite friends to any turf plan or open match, track who is confirmed, and keep game details organized in one place.",
    cta: "Explore Squads",
    href: LANDING_ROUTES.SQUAD_UP,
  },
];

export default function Introduction() {
  return (
    <section
      id="introduction"
      className="scroll-mt-24 border-t border-white/60 bg-[#f6f8f5] py-16 sm:py-20"
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-6 lg:px-8">
        <div className="mb-12">
          <span className="text-xs font-semibold uppercase tracking-widest text-[#16a34a]">
            Platform Overview
          </span>
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-[#0f1a14] sm:text-4xl">
            Everything You Need to Play
          </h2>
          <p className="mt-3 text-sm text-[#4b6355] sm:text-base">
            How TeamUp simplifies finding local turfs, joining open matches, competing in
            tournaments, and coordinating with your squad.
          </p>
        </div>

        <ol className="relative space-y-8 border-l-2 border-[#d5ddd7] pl-6 sm:pl-8">
          {FEATURE_MILESTONES.map((item) => (
            <li key={item.id} className="relative">
              <span
                aria-hidden="true"
                className="absolute -left-[33px] top-2 flex h-4 w-4 items-center justify-center rounded-full border-2 border-[#16a34a] bg-[#e8f8ee] sm:-left-[41px]"
              />
              <div className="rounded-[20px] border border-[#e3e8e4] bg-white p-6 transition-colors hover:border-[#b9d9c4]">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#16a34a]">
                    {item.eyebrow}
                  </span>
                  <Link
                    href={item.href}
                    className="text-xs font-semibold text-[#0f1a14] transition-colors hover:text-[#16a34a]"
                  >
                    {item.cta} &rarr;
                  </Link>
                </div>
                <h3 className="mt-1.5 text-lg font-bold text-[#0f1a14]">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#4b6355]">
                  {item.description}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

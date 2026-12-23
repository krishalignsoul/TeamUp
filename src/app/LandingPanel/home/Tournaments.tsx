import Image from "next/image";
import { UPCOMING_TOURNAMENTS, tournamentSection } from "@/content/LandingPanel/Home/tournaments";

export default function Tournaments() {
  return (
    <section id="tournaments" className="scroll-mt-24 border-t border-white/60 py-20">
      <div className="mx-auto max-w-6xl px-5 sm:px-6 lg:px-8">
        <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="text-xs font-semibold uppercase tracking-[0.22em] text-[#16a34a]">
              {tournamentSection.eyebrow}
            </span>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-[#0f1a14] sm:text-4xl">
              {tournamentSection.title}
            </h2>
          </div>
          <p className="max-w-md text-sm text-[#4b6355] sm:text-right sm:text-base">
            {tournamentSection.description}
          </p>
        </div>

        <div className="divide-y divide-[#d5e0d9] border-y border-[#d5e0d9]">
          {UPCOMING_TOURNAMENTS.map((tournament, idx) => (
            <div
              key={tournament.id}
              className="group grid items-center gap-4 px-2 py-6 transition-colors duration-200 hover:bg-white/55 sm:px-4 md:grid-cols-12 md:gap-6"
            >
              {/* Date & Sport */}
              <div className="flex items-center gap-4 md:col-span-3">
                <span className="font-mono text-xs font-semibold text-[#6b8576]">
                  {String(idx + 1).padStart(2, "0")}
                </span>
                <div>
                  <p className="text-sm font-bold text-[#0f1a14]">{tournament.date}</p>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#16a34a]">
                    {tournament.sport}
                  </p>
                </div>
              </div>

              {/* Tournament Name & Venue */}
              <div className="transition-transform duration-200 group-hover:translate-x-1 md:col-span-5">
                <Image
                  src={tournament.imageUrl}
                  alt=""
                  width={48}
                  height={48}
                  className="float-left mr-3 size-12 rounded-lg object-cover"
                />
                <h3 className="text-lg font-bold text-[#0f1a14] sm:text-xl">
                  {tournament.name}
                </h3>
                <p className="mt-0.5 text-sm text-[#4b6355]">{tournament.location}</p>
              </div>

              {/* Prize, Entry Fee & Status */}
              <div className="flex flex-wrap items-center justify-between gap-4 md:col-span-4 md:justify-end">
                <div className="md:text-right">
                  <p className="text-sm font-semibold text-[#15803d]">
                    {tournament.prizeInfo}
                  </p>
                  <p className="text-xs text-[#4b6355]">
                    {tournamentSection.entry} <span className="font-semibold text-[#0f1a14]">{tournament.entryFee}</span>
                  </p>
                </div>

                <span className="rounded-full bg-[#0b1f14] px-3.5 py-1 text-xs font-semibold text-[#a3e635]">
                  {tournament.status}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

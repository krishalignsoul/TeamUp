import Image from "next/image";
import Link from "next/link";
import SectionHeading from "@/components/SectionHeading/SectionHeading";
import { EmptyState } from "@/components/SectionState/SectionState";
import { ASSETS } from "@/constants/assets";
import { ROUTES } from "@/constants/routes";
import { tournamentSection } from "@/content/LandingPanel/Home/tournaments";
import type { PublicTournament } from "@/content/LandingPanel/landing.types";
import { getTournaments, getTournamentStatus } from "@/lib/landingPanel";
import { formatShortDay, openPlaces } from "@/lib/sports";
import { formatMoney } from "@/lib/turfPanel";
import InView from "./InView";
import styles from "./Tournaments.module.css";
import Trophy from "./Trophy";

export default async function Tournaments() {
  const tournaments = await getTournaments();

  return (
    <section id="tournaments" className="scroll-mt-16 overflow-hidden bg-[#0a1a12] text-[#f5f4ee]">
      <div className="mx-auto max-w-6xl px-5 pb-14 pt-20 sm:px-6 sm:pt-28 lg:px-8">
        <SectionHeading title={tournamentSection.title} description={tournamentSection.description} listsRecords={tournaments.length > 0} dark />
        {tournaments.length === 0 && (
          <div className="mt-12 pb-10">
            <EmptyState title={tournamentSection.emptyTitle} description={tournamentSection.emptyDescription} dark />
          </div>
        )}
      </div>
      {tournaments.map((tournament) => (
        <TournamentPoster key={tournament.id} tournament={tournament} />
      ))}
    </section>
  );
}

function TournamentPoster({ tournament }: { tournament: PublicTournament }) {
  const isOneDay = tournament.startsOn === tournament.endsOn;
  const details = [
    {
      label: tournamentSection.dates,
      value: isOneDay ? formatShortDay(tournament.startsOn) : `${formatShortDay(tournament.startsOn)} – ${formatShortDay(tournament.endsOn)}`,
    },
    { label: tournamentSection.registration, value: formatShortDay(tournament.registrationCloses) },
    {
      label: tournamentSection.entry,
      value: tournament.entryFee === 0 ? tournamentSection.free : `${formatMoney(tournament.entryFee)} ${tournamentSection.perTeam}`,
    },
    {
      label: tournamentSection.places,
      value: `${openPlaces(tournament)} ${tournamentSection.of} ${tournament.capacity} ${tournamentSection.left}`,
    },
  ];

  return (
    <article>
      <div className={styles.poster}>
        <Image src={ASSETS.GROUNDS.STANDS_FOOTBALL} alt="" fill sizes="(max-width: 1024px) 200vw, 100vw" className={styles.stands} />
        <div aria-hidden="true" className={styles.shade} />
        <div className={styles.stage}>
          <div className={styles.words}>
            <p className="flex flex-wrap items-center gap-4 text-base font-semibold">
              <span className="rounded-full bg-[#a3e635] px-4 py-2 text-sm text-[#0b1f14]">{getTournamentStatus(tournament)}</span>
              {tournament.sport}
            </p>
            <h3 className={styles.title}>{tournament.title}</h3>
            <p className="mt-6 max-w-[36ch] text-lg text-[#e4ebe6]">{tournament.description}</p>
          </div>
          <Trophy title={tournament.title} plate={`${tournament.sport}, ${formatShortDay(tournament.startsOn)}`} />
        </div>

        <div className={styles.plinth}>
          <p className="sr-only">
            {tournament.confirmed} {tournamentSection.placeTaken}, {openPlaces(tournament)} {tournamentSection.placeOpen}
          </p>
          <InView amount={0.5} className={styles.shields}>
            {Array.from({ length: tournament.capacity }, (_, idx) => (
              <Shield key={idx} number={idx + 1} taken={idx < tournament.confirmed} />
            ))}
          </InView>
          <p aria-hidden="true" className={styles.caption}>
            {tournamentSection.shieldsTitle}
          </p>
        </div>
      </div>

      <dl className="mx-auto grid max-w-6xl grid-cols-2 gap-x-6 gap-y-7 px-5 py-12 sm:px-6 lg:grid-cols-[1.4fr_1fr_1.1fr_1fr_1.5fr] lg:px-8 lg:py-16">
        {details.map((detail) => (
          <div key={detail.label}>
            <dt className="text-sm text-[#b9c7be]">{detail.label}</dt>
            <dd className="mt-1 text-balance text-lg font-bold">{detail.value}</dd>
          </div>
        ))}
        <div className="col-span-2 lg:col-span-1">
          <dt className="text-sm text-[#b9c7be]">{tournamentSection.venue}</dt>
          <dd className="mt-1 text-balance text-lg font-bold">
            {tournament.venue}
            {tournament.turfId && (
              <Link
                href={ROUTES.turfDetails(tournament.turfId)}
                className="mt-1.5 block text-base font-semibold text-[#a3e635] underline decoration-[#a3e635]/40 underline-offset-4 hover:decoration-[#a3e635]"
              >
                {tournamentSection.viewVenue}
              </Link>
            )}
          </dd>
        </div>
      </dl>
    </article>
  );
}

/** A team that is in has its silver shield on the plinth. A free place is only marked out. */
function Shield({ number, taken }: { number: number; taken: boolean }) {
  return (
    <div aria-hidden="true" className={styles.shield} data-taken={taken} style={{ "--order": number - 1 } as React.CSSProperties}>
      <svg viewBox="-54 -61 108 126" className={styles.mark}>
        <path d="M-44-48Q-22-44 0-52 22-44 44-48C48-8 44 36 0 60-44 36-48-8-44-48Z" fill="#050706" stroke="#8d9992" strokeWidth="1.4" strokeDasharray="4 4" />
      </svg>
      {taken && <Image src={ASSETS.GEAR.SHIELD} alt="" fill sizes="108px" className={styles.plate} />}
      <span className={styles.number}>{number}</span>
      <span className={styles.state}>{taken ? tournamentSection.placeTaken : tournamentSection.placeOpen}</span>
    </div>
  );
}

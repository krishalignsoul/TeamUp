import Link from "next/link";
import SectionHeading from "@/components/SectionHeading/SectionHeading";
import { EmptyState } from "@/components/SectionState/SectionState";
import { ROUTES } from "@/constants/routes";
import { community } from "@/content/LandingPanel/Home/matches";
import { SPORT_CATEGORIES } from "@/content/LandingPanel/Home/sports";
import { getTournaments, getTournamentStatus, getUpcomingMatches } from "@/lib/landingPanel";
import { formatShortDay, getCategoryId, openPlaces } from "@/lib/sports";
import { formatHour } from "@/lib/turfPanel";
import styles from "./CommunityHighlights.module.css";
import InView from "./InView";
import LedText from "./LedText";

const twoDigits = (value: number) => String(value).padStart(2, "0");

export default async function CommunityHighlights() {
  const [matches, tournaments] = await Promise.all([getUpcomingMatches(), getTournaments()]);
  const openMatches = matches.filter((match) => openPlaces(match) > 0);
  const [closest] = [...openMatches].sort((a, b) => openPlaces(a) - openPlaces(b));
  const others = openMatches.filter((match) => match !== closest).slice(0, 3);
  const tournament = tournaments.find((item) => getTournamentStatus(item) === "Registration open");
  const popularSports = SPORT_CATEGORIES.map((sport) => ({
    ...sport,
    count: openMatches.filter((match) => getCategoryId(match.sport) === sport.id).length,
  }))
    .filter((sport) => sport.count > 0)
    .sort((a, b) => b.count - a.count);
  const ticker = openMatches.map((match) => `${match.title}   ${formatShortDay(match.date)} ${formatHour(match.startHour)}   ${community.needs} ${openPlaces(match)}`);

  return (
    <section id="community" className={`${styles.night} scroll-mt-16 overflow-hidden pt-20 text-[#f5f4ee] sm:pt-28`}>
      <div className="mx-auto max-w-6xl px-5 pb-20 sm:px-6 sm:pb-28 lg:px-8">
        <SectionHeading
          title={closest ? community.title : community.emptyTitle}
          description={closest ? community.description : undefined}
          listsRecords={!!closest}
          dark
        />

        {!closest && (
          <div className="mt-10">
            <EmptyState
              title={community.emptyCardTitle}
              description={community.emptyDescription}
              action={{ label: community.emptyAction, href: ROUTES.signup }}
              dark
            />
          </div>
        )}

        {closest && (
          <InView amount={0.2} className={styles.rig}>
            <div className={styles.board}>
              <div className={styles.headline}>
                <h3>
                  <LedText text={closest.title} color="#f4f7ee" className={styles.ledTitle} />
                  <span className="sr-only">{closest.title}</span>
                </h3>
                <p className="mt-4 text-base text-[#c4d0c8]">
                  {formatShortDay(closest.date)}, {formatHour(closest.startHour)}. {closest.turfName}, {closest.area}.
                </p>
              </div>

              <dl className={styles.score}>
                {[
                  { label: community.playersIn, value: closest.confirmed, color: "#a3e635" },
                  { label: community.toGo, value: openPlaces(closest), color: "#ff5a36" },
                ].map((item) => (
                  <div key={item.label} className={styles.cell}>
                    <dt className="text-base font-semibold text-[#dfe7e2] sm:text-lg">{item.label}</dt>
                    <dd>
                      <LedText text={twoDigits(item.value)} color={item.color} unlit className={styles.ledNumber} />
                      <span className="sr-only">{item.value}</span>
                    </dd>
                  </div>
                ))}
              </dl>

              <ul className={styles.rows}>
                {others.map((match) => (
                  <li key={match.id} className={styles.row}>
                    <LedText text={twoDigits(openPlaces(match))} unlit className={styles.ledSmall} />
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-[#ffcf73]">
                        {community.needs} <span className="sr-only">{openPlaces(match)} </span>
                        {openPlaces(match) === 1 ? community.player : community.players}
                      </p>
                      <h4 className="text-lg font-bold leading-snug">{match.title}</h4>
                      <p className="text-sm text-[#c4d0c8]">
                        {formatShortDay(match.date)}, {formatHour(match.startHour)}, {match.area}
                      </p>
                    </div>
                  </li>
                ))}
                {tournament && (
                  <li className={styles.row}>
                    <LedText text={twoDigits(openPlaces(tournament))} color="#a3e635" unlit className={styles.ledSmall} />
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-[#bef264]">
                        <span className="sr-only">{openPlaces(tournament)} </span>
                        {community.teamPlaces}
                      </p>
                      <h4 className="text-lg font-bold leading-snug">
                        <Link href={ROUTES.tournaments} className="underline-offset-4 hover:underline">
                          {tournament.title}
                        </Link>
                      </h4>
                      <p className="text-sm text-[#c4d0c8]">
                        {formatShortDay(tournament.startsOn)}, {tournament.area}
                      </p>
                    </div>
                  </li>
                )}
              </ul>
            </div>
          </InView>
        )}

        {popularSports.length > 0 && (
          <div className="mt-14 flex flex-col gap-5 md:flex-row md:items-baseline md:justify-between md:gap-14">
            <h3 className="shrink-0 text-base font-medium text-[#c4d0c8]">{community.sportsTitle}</h3>
            <ul className="flex flex-wrap gap-x-12 gap-y-5">
              {popularSports.map((sport) => (
                <li key={sport.id}>
                  <Link href={`${ROUTES.turfs}?sport=${sport.id}`} className="group block">
                    <span className="text-3xl font-medium tracking-[-.04em] transition-colors group-hover:text-[#a3e635] sm:text-4xl">{sport.name}</span>
                    <span className="mt-1 block text-sm text-[#c4d0c8]">
                      {sport.count} {sport.count === 1 ? community.match : community.matches}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* Pitch-side LED boards. The same matches are listed in words above and below. */}
      {ticker.length > 0 && (
        <Link href={ROUTES.recentMatches} aria-label={community.see} className={styles.ticker}>
          <span className={styles.tape}>
            {[0, 1].map((copy) => (
              <span key={copy} className={styles.loop}>
                {ticker.map((line, idx) => (
                  <LedText key={line} text={line} color={idx % 2 ? "#a3e635" : undefined} className={styles.ledTape} />
                ))}
              </span>
            ))}
          </span>
        </Link>
      )}
    </section>
  );
}

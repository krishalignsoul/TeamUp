import SectionHeading from "@/components/SectionHeading/SectionHeading";
import { EmptyState } from "@/components/SectionState/SectionState";
import { ROUTES } from "@/constants/routes";
import { matchBoard } from "@/content/LandingPanel/Home/matches";
import { getUpcomingMatches } from "@/lib/landingPanel";
import MatchBoard from "./MatchBoard";

export default async function RecentMatches() {
  const matches = await getUpcomingMatches();

  return (
    <section id="recent-matches" className="scroll-mt-16 overflow-hidden bg-[#dcd9c8] py-20 sm:py-28">
      <div className="mx-auto max-w-6xl px-5 sm:px-6 lg:px-8">
        <SectionHeading title={matchBoard.title} description={matchBoard.description} listsRecords={matches.length > 0} />

        <p className="mt-8 max-w-2xl text-pretty text-lg leading-relaxed text-[#0f1a14]">
          <strong>{matchBoard.ruleTitle}</strong> {matchBoard.rule}
        </p>

        <div className="mt-10">
          {matches.length > 0 ? (
            <MatchBoard matches={matches} />
          ) : (
            <EmptyState
              title={matchBoard.emptyTitle}
              description={matchBoard.emptyDescription}
              action={{ label: matchBoard.emptyAction, href: ROUTES.squadUp }}
            />
          )}
        </div>
      </div>
    </section>
  );
}

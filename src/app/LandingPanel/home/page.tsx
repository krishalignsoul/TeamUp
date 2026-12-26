import { Suspense } from "react";
import SectionBoundary from "@/components/SectionState/SectionBoundary";
import { SectionSkeleton } from "@/components/SectionState/SectionState";
import CommunityCta from "./CommunityCta";
import CommunityHighlights from "./CommunityHighlights";
import HeroSection from "./HeroSection";
import HostMatch from "./HostMatch";
import Introduction from "./Introduction";
import RecentMatches from "./RecentMatches";
import SportsCategories from "./SportsCategories";
import Tournaments from "./Tournaments";
import TurfBooking from "./TurfBooking";
import WhyTeamUp from "./WhyTeamUp";

const RECORD_SECTIONS = [
  { name: "sports", Section: SportsCategories },
  { name: "turfs", Section: TurfBooking },
  { name: "community highlights", Section: CommunityHighlights, dark: true },
  { name: "matches", Section: RecentMatches },
  { name: "match hosting", Section: HostMatch },
  { name: "tournaments", Section: Tournaments },
];

export default function Home() {
  return (
    <>
      <HeroSection />
      {RECORD_SECTIONS.map(({ name, Section, dark }) => (
        <SectionBoundary key={name} name={name}>
          <Suspense fallback={<SectionSkeleton dark={dark} />}>
            <Section />
          </Suspense>
        </SectionBoundary>
      ))}
      <Introduction />
      <WhyTeamUp />
      <CommunityCta />
    </>
  );
}

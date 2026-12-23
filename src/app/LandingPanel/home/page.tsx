import HeroSection from "./HeroSection";
import Introduction from "./Introduction";
import RecentMatches from "./RecentMatches";
import Reviews from "./Reviews";
import SquadUp from "./SquadUp";
import Tournaments from "./Tournaments";
import TurfBooking from "./TurfBooking";

export default function Home() {
  return (
    <>
      <HeroSection />
      <TurfBooking />
      <Introduction />
      <RecentMatches />
      <Tournaments />
      <SquadUp />
      <Reviews />
    </>
  );
}

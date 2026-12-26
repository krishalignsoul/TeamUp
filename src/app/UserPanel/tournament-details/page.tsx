import type { Metadata } from "next";
import { Suspense } from "react";
import TournamentDetails from "./TournamentDetails";

export const metadata: Metadata = {
  title: "Tournament Details — TeamUp",
};

export default function UserTournamentDetailsPage() {
  return (
    <Suspense>
      <TournamentDetails />
    </Suspense>
  );
}

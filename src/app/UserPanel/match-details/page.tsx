import type { Metadata } from "next";
import { Suspense } from "react";
import MatchDetails from "./MatchDetails";

export const metadata: Metadata = {
  title: "Match Details — TeamUp",
};

export default function UserMatchDetailsPage() {
  return (
    <Suspense>
      <MatchDetails />
    </Suspense>
  );
}

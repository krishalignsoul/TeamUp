import type { Metadata } from "next";
import { Suspense } from "react";
import ManageTournament from "./ManageTournament";

export const metadata: Metadata = {
  title: "Manage Tournament — TeamUp Turf Owner",
};

export default function TurfManageTournamentPage() {
  return (
    <Suspense>
      <ManageTournament />
    </Suspense>
  );
}

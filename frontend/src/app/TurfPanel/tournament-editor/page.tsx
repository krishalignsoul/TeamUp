import type { Metadata } from "next";
import { Suspense } from "react";
import TournamentEditor from "./TournamentEditor";

export const metadata: Metadata = {
  title: "Tournament Editor — TeamUp Turf Owner",
};

export default function TurfTournamentEditorPage() {
  return (
    <Suspense>
      <TournamentEditor />
    </Suspense>
  );
}

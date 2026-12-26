import type { Metadata } from "next";
import MyTournaments from "./MyTournaments";

export const metadata: Metadata = {
  title: "My Tournaments — TeamUp Turf Owner",
};

export default function TurfMyTournamentsPage() {
  return <MyTournaments />;
}

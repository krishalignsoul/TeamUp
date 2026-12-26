import type { Metadata } from "next";
import Matches from "./Matches";

export const metadata: Metadata = {
  title: "Join a Match — TeamUp",
};

export default function UserMatchesPage() {
  return <Matches />;
}

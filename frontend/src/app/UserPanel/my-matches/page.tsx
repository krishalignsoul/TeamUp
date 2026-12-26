import type { Metadata } from "next";
import MyMatches from "./MyMatches";

export const metadata: Metadata = {
  title: "My Matches — TeamUp",
};

export default function UserMyMatchesPage() {
  return <MyMatches />;
}

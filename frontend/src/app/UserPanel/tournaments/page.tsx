import type { Metadata } from "next";
import Tournaments from "./Tournaments";

export const metadata: Metadata = {
  title: "Tournaments — TeamUp",
};

export default function UserTournamentsPage() {
  return <Tournaments />;
}

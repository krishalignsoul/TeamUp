import type { Metadata } from "next";
import TurfDashboard from "./TurfDashboard";

export const metadata: Metadata = {
  title: "Dashboard — TeamUp Turf Owner",
};

export default function TurfDashboardPage() {
  return <TurfDashboard />;
}

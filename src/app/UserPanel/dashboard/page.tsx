import type { Metadata } from "next";
import Dashboard from "./Dashboard";

export const metadata: Metadata = {
  title: "Dashboard — TeamUp",
};

export default function UserDashboardPage() {
  return <Dashboard />;
}

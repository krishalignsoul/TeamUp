import type { Metadata } from "next";
import DashboardView from "./DashboardView";

export const metadata: Metadata = {
  title: "Dashboard — TeamUp CRM",
};

export default function CrmDashboardPage() {
  return <DashboardView />;
}

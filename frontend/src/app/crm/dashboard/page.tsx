import type { Metadata } from "next";
import CrmShell from "@/app/crm/layout/CrmShell";
import { crmSiteConfig } from "@/config/crm/site.config";
import { DASHBOARD_HEADER } from "@/content/crm/Dashboard/dashboard";
import DashboardActions from "./DashboardActions";
import KpiCards from "./KpiCards";
import PipelineStages from "./PipelineStages";
import QuarterTarget from "./QuarterTarget";
import RevenueChart from "./RevenueChart";
import TopMarkets from "./TopMarkets";

export const metadata: Metadata = {
  title: `Dashboard — ${crmSiteConfig.title}`,
};

export default function CrmDashboardPage() {
  const { dateLabel, greeting, summary } = DASHBOARD_HEADER;

  return (
    <CrmShell eyebrow={dateLabel} title={greeting} subtitle={summary} actions={<DashboardActions />}>
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        <RevenueChart />
        <QuarterTarget />
      </div>

      <KpiCards />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <PipelineStages />
        <TopMarkets />
      </div>
    </CrmShell>
  );
}

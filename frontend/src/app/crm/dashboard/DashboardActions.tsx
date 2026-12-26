"use client";

import { useState } from "react";
import { useCrmData } from "@/app/crm/layout/CrmDataProvider";
import { DASHBOARD_HEADER, MONTHLY_REVENUE, QUARTERLY_REVENUE } from "@/content/crm/Dashboard/dashboard";
import NewDealDialog from "./NewDealDialog";

export default function DashboardActions() {
  const { period, notify } = useCrmData();
  const [isDealOpen, setIsDealOpen] = useState(false);
  const series = period === "month" ? MONTHLY_REVENUE : QUARTERLY_REVENUE;

  const handleExport = () => {
    const rows = [
      ["Period", "Revenue (INR)", "Goal (INR)"],
      ...series.map((item) => [item.label, String(item.total), String(item.goal)]),
    ];
    const csv = rows.map((r) => r.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `teamup-crm-${period}-revenue.csv`;
    link.click();
    URL.revokeObjectURL(url);
    notify("Exported revenue report CSV.");
  };

  return (
    <div className="flex items-center gap-2.5">
      <button
        type="button"
        onClick={handleExport}
        className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-border bg-card px-3.5 py-2 text-xs font-semibold text-heading transition hover:border-emerald"
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="size-3.5">
          <path d="M12 3v12m0 0-4-4m4 4 4-4M4 19h16" />
        </svg>
        {DASHBOARD_HEADER.exportLabel}
      </button>
      <button
        type="button"
        onClick={() => setIsDealOpen(true)}
        className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-button-gradient px-4 py-2 text-xs font-bold text-white shadow-sm shadow-dark-forest/25 transition hover:brightness-110"
      >
        <span>+</span>
        {DASHBOARD_HEADER.newDealLabel}
      </button>

      {isDealOpen && <NewDealDialog onClose={() => setIsDealOpen(false)} />}
    </div>
  );
}

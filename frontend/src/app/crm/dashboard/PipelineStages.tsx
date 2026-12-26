"use client";

import Link from "next/link";
import { useCrmData } from "@/app/crm/layout/CrmDataProvider";
import { CRM_ROUTES } from "@/constants/routes";
import { PIPELINE_SUMMARY, STRIPED_FILL } from "@/content/crm/Dashboard/dashboard";

export default function PipelineStages() {
  const { darkMode, searchQuery, stages } = useCrmData();
  const query = searchQuery.trim().toLowerCase();
  const filteredStages = stages.filter((stage) => stage.name.toLowerCase().includes(query));

  return (
    <section className="rounded-2xl border border-border bg-card p-5 lg:col-span-7">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-baseline gap-2">
          <h2 className="text-sm font-semibold text-heading">{PIPELINE_SUMMARY.title}</h2>
          <span className="text-xs text-secondary-text">{PIPELINE_SUMMARY.open}</span>
        </div>
        <Link
          href={CRM_ROUTES.deals}
          className={`text-xs font-semibold hover:underline ${
            darkMode ? "text-mint" : "text-emerald"
          }`}
        >
          {PIPELINE_SUMMARY.link}
        </Link>
      </div>

      <div className="mt-4 space-y-4">
        {filteredStages.map((stage) => (
          <div key={stage.id} className="space-y-1.5">
            <div className="flex items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-2.5">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-background px-2.5 py-0.5 font-medium text-heading">
                  <span className="size-1.5 rounded-full" style={{ backgroundColor: stage.dotColor }} />
                  {stage.name}
                </span>
                <span className="text-secondary-text">{stage.dealsCount} deals</span>
              </div>
              <span className="font-semibold text-heading">{stage.amount}</span>
            </div>
            <div className="h-3.5 w-full overflow-hidden rounded-md bg-background">
              <div
                style={{
                  width: `${stage.percent}%`,
                  backgroundImage: STRIPED_FILL,
                }}
                className="h-full rounded-md border border-mint/45"
              />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

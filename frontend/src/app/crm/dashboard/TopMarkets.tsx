"use client";

import Link from "next/link";
import { useCrmData } from "@/app/crm/layout/CrmDataProvider";
import { CRM_ROUTES } from "@/constants/routes";
import { MARKETS_SUMMARY, TOP_MARKETS } from "@/content/crm/Dashboard/dashboard";

export default function TopMarkets() {
  const { darkMode, searchQuery } = useCrmData();
  const query = searchQuery.trim().toLowerCase();
  const filteredMarkets = TOP_MARKETS.filter(
    (market) => market.name.toLowerCase().includes(query) || market.code.toLowerCase().includes(query),
  );

  return (
    <section className="rounded-2xl border border-border bg-card p-5 lg:col-span-5">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-baseline gap-2">
          <h2 className="text-sm font-semibold text-heading">{MARKETS_SUMMARY.title}</h2>
          <span className="text-xs text-secondary-text">{MARKETS_SUMMARY.period}</span>
        </div>
        <Link
          href={CRM_ROUTES.reports}
          className={`text-xs font-semibold hover:underline ${
            darkMode ? "text-mint" : "text-emerald"
          }`}
        >
          {MARKETS_SUMMARY.link}
        </Link>
      </div>

      <div className="mt-4 space-y-4">
        {filteredMarkets.map((market) => (
          <div key={market.code} className="flex items-center gap-3">
            <span
              className={`grid size-8 shrink-0 place-items-center rounded-full border border-border bg-background text-[11px] font-bold ${
                darkMode ? "text-mint" : "text-emerald"
              }`}
            >
              {market.code}
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-heading">{market.name}</span>
                <span className="font-semibold text-heading">{market.amount}</span>
              </div>
              <div className="mt-1.5 flex items-center gap-2">
                <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-background">
                  <div
                    className="h-full rounded-full bg-bright-emerald"
                    style={{ width: `${market.percent}%` }}
                  />
                </div>
                <span className="text-[10px] font-medium text-secondary-text">{market.share}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

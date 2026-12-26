"use client";

import Link from "next/link";
import { useState } from "react";
import { DataTable, EmptyState, PageHeader, Panel, PRIMARY_BUTTON, StatCard, StatusChip, Tabs, TEXT_LINK } from "@/components/PanelUI/PanelUI";
import { TURF_ROUTES } from "@/constants/routes";
import { COMMISSION_PERCENT, EARLIER_RELEASED_EARNINGS } from "@/content/TurfPanel/business";
import { formatDate, formatMoney } from "@/lib/turfPanel";
import { useTurfData } from "@/app/TurfPanel/layout/TurfDataProvider";

const FILTERS = ["All", "Available", "On hold"] as const;

export default function Earnings() {
  const { earningRows, balances } = useTurfData();
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("All");
  const shown = earningRows.filter((item) => filter === "All" || item.status === filter);
  const commission = earningRows.reduce((total, item) => total + item.commission, 0);

  return (
    <div className="space-y-4">
      <PageHeader title="Earnings" description="Your share of online bookings and tournament fees, after refunds and TeamUp commission.">
        <Link href={TURF_ROUTES.withdrawals} className={PRIMARY_BUTTON}>Withdraw</Link>
      </PageHeader>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total earnings" value={formatMoney(balances.total)} note={`Includes ${formatMoney(EARLIER_RELEASED_EARNINGS)} from before this list`} />
        <StatCard label="Available" value={formatMoney(balances.available)} note={`${formatMoney(balances.reserved)} set aside for withdrawals`} />
        <StatCard label="On hold" value={formatMoney(balances.held)} note="Released after the slot or event ends" />
        <StatCard label="TeamUp commission" value={formatMoney(commission)} note={`${COMMISSION_PERCENT}% demo rate, on the items below`} />
      </div>

      <Panel title="Earnings by booking" note="Walk-in payments are collected at your turf, so they are not listed." action={<Tabs label="Filter earnings" active={filter} onChange={setFilter} items={FILTERS.map((id) => ({ id, label: id }))} />}>
        {shown.length === 0 ? (
          <EmptyState title="Nothing here" text="Choose another filter to see your earnings." />
        ) : (
          <DataTable label="Earnings" columns={["From", "Date", "Paid", "Refunded", "Commission", "Your share", "Status"]}>
            {shown.map((item) => (
              <tr key={item.id} className="tabular-nums">
                <td>
                  <span className="block font-medium text-heading">{item.label}</span>
                  <span className="text-xs text-secondary-text">
                    <Link href={item.id.startsWith("TR-") ? `${TURF_ROUTES.manageTournament}?id=${item.id}` : `${TURF_ROUTES.bookingDetails}?id=${item.id}`} className={TEXT_LINK}>{item.id}</Link>, {item.detail}
                  </span>
                </td>
                <td className="whitespace-nowrap">{formatDate(item.date)}</td>
                <td>{formatMoney(item.gross)}</td>
                <td>{formatMoney(item.refund)}</td>
                <td>{formatMoney(item.commission)}</td>
                <td className="font-semibold text-heading">{formatMoney(item.net)}</td>
                <td><StatusChip status={item.net > 0 ? item.status : "Refunded"} /></td>
              </tr>
            ))}
          </DataTable>
        )}
      </Panel>
    </div>
  );
}

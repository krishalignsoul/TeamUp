"use client";

import Link from "next/link";
import { useState } from "react";
import { DataTable, EmptyState, INPUT_CLASS, PageHeader, Panel, PRIMARY_BUTTON, StatusChip, TEXT_LINK } from "@/components/PanelUI/PanelUI";
import { TURF_ROUTES } from "@/constants/routes";
import { DEMO_TODAY } from "@/content/TurfPanel/grounds";
import { formatDay, formatMoney, formatTime, getBookingStatus } from "@/lib/turfPanel";
import { useTurfData } from "@/app/TurfPanel/layout/TurfDataProvider";
import WalkInForm from "./WalkInForm";

const EMPTY_FILTERS = { query: "", ground: "", status: "", channel: "", period: "" };

export default function Bookings() {
  const { bookings, grounds } = useTurfData();
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [recording, setRecording] = useState(false);

  const query = filters.query.trim().toLowerCase();
  const shown = bookings
    .filter((item) => {
      if (query && !`${item.id} ${item.customer} ${item.contact}`.toLowerCase().includes(query)) return false;
      if (filters.ground && item.groundId !== filters.ground) return false;
      if (filters.status && getBookingStatus(item) !== filters.status) return false;
      if (filters.channel && item.channel !== filters.channel) return false;
      if (filters.period === "today" && item.date !== DEMO_TODAY) return false;
      if (filters.period === "upcoming" && item.date <= DEMO_TODAY) return false;
      if (filters.period === "past" && item.date >= DEMO_TODAY) return false;
      return true;
    })
    .sort((a, b) => b.date.localeCompare(a.date) || b.startHour - a.startHour);

  const selects = [
    { key: "period", label: "Date", options: [["", "Any date"], ["today", "Today"], ["upcoming", "After today"], ["past", "Before today"]] },
    { key: "ground", label: "Ground", options: [["", "All grounds"], ...grounds.filter((item) => item.published).map((item) => [item.id, item.name])] },
    { key: "status", label: "Status", options: [["", "Any status"], ["Confirmed", "Confirmed"], ["Completed", "Completed"], ["Cancelled", "Cancelled"]] },
    { key: "channel", label: "Booked through", options: [["", "Any source"], ["Online", "Online"], ["Walk-in", "Walk-in"], ["Owner", "Owner"]] },
  ] as const;

  return (
    <div className="space-y-4">
      <PageHeader title="Bookings" description="Online and walk-in bookings for your grounds, in one list.">
        <button type="button" onClick={() => setRecording(true)} className={PRIMARY_BUTTON}>Record walk-in</button>
      </PageHeader>

      <Panel>
        <div className="mb-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-6">
          <input
            type="search"
            aria-label="Search bookings"
            placeholder="Search name, phone or booking ID"
            value={filters.query}
            onChange={(event) => setFilters((prev) => ({ ...prev, query: event.target.value }))}
            className={`${INPUT_CLASS} sm:col-span-2`}
          />
          {selects.map((select) => (
            <select
              key={select.key}
              aria-label={select.label}
              value={filters[select.key]}
              onChange={(event) => setFilters((prev) => ({ ...prev, [select.key]: event.target.value }))}
              className={INPUT_CLASS}
            >
              {select.options.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </select>
          ))}
        </div>

        {shown.length === 0 ? (
          <EmptyState title="No bookings match" text="Try a different search or filter.">
            <button type="button" onClick={() => setFilters(EMPTY_FILTERS)} className={TEXT_LINK}>Clear filters</button>
          </EmptyState>
        ) : (
          <DataTable label="Bookings" columns={["Booking", "Customer", "Ground and time", "For", "Amount", "Status"]}>
            {shown.map((item) => (
              <tr key={item.id}>
                <td>
                  <Link href={`${TURF_ROUTES.bookingDetails}?id=${item.id}`} className={TEXT_LINK}>{item.id}</Link>
                  <span className="block text-xs text-secondary-text">{item.channel}</span>
                </td>
                <td>
                  <span className="block font-medium text-heading">{item.customer}</span>
                  <span className="text-xs text-secondary-text">{item.contact}</span>
                </td>
                <td className="whitespace-nowrap">
                  <span className="block text-heading">{grounds.find((ground) => ground.id === item.groundId)?.name}, {formatDay(item.date)}</span>
                  <span className="text-xs text-secondary-text">{formatTime(item.startHour, item.hours)}</span>
                </td>
                <td>{item.purpose}</td>
                <td className="font-medium whitespace-nowrap text-heading tabular-nums">{formatMoney(item.total)}</td>
                <td><StatusChip status={getBookingStatus(item)} /></td>
              </tr>
            ))}
          </DataTable>
        )}
      </Panel>

      {recording && <WalkInForm onClose={() => setRecording(false)} />}
    </div>
  );
}

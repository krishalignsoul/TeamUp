"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { EmptyState, Notice, PageHeader, PRIMARY_BUTTON, SECONDARY_BUTTON, StatusChip, Tabs } from "@/components/PanelUI/PanelUI";
import { TURF_ROUTES } from "@/constants/routes";
import type { ApprovalStatus } from "@/content/TurfPanel/turf.types";
import { formatDate, formatMoney } from "@/lib/turfPanel";
import { useTurfData } from "@/app/TurfPanel/layout/TurfDataProvider";

const FILTERS: ("All" | ApprovalStatus)[] = ["All", "Approved", "Pending", "Rejected"];

export default function MyGrounds() {
  const { grounds } = useTurfData();
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("All");
  const shown = grounds.filter((ground) => filter === "All" || ground.approval === filter);

  return (
    <div className="space-y-4">
      <PageHeader title="My Grounds" description="Each ground needs Admin approval before players can find and book it.">
        <Link href={TURF_ROUTES.groundEditor} className={PRIMARY_BUTTON}>Add ground</Link>
      </PageHeader>

      <Tabs
        label="Filter grounds by approval"
        active={filter}
        onChange={setFilter}
        items={FILTERS.map((id) => ({
          id,
          label: `${id} (${id === "All" ? grounds.length : grounds.filter((ground) => ground.approval === id).length})`,
        }))}
      />

      {shown.length === 0 ? (
        <EmptyState title={`No ${filter.toLowerCase()} grounds`} text="Choose another filter, or add a ground." />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {shown.map((ground) => (
            <article key={ground.id} className="flex flex-col overflow-hidden rounded-2xl border border-border bg-card">
              <div className="relative h-44 bg-background">
                {ground.photos[0] && (
                  <Image
                    src={ground.photos[0]}
                    alt={ground.name}
                    fill
                    sizes="(min-width: 1280px) 560px, (min-width: 768px) 45vw, 95vw"
                    unoptimized={ground.photos[0].startsWith("blob:")}
                    className="object-cover"
                  />
                )}
              </div>
              <div className="flex flex-1 flex-col gap-3 p-4 sm:p-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h2 className="text-base font-bold text-heading">{ground.name}</h2>
                    <p className="text-xs text-secondary-text">{ground.area}, {ground.city}</p>
                  </div>
                  <StatusChip status={ground.approval} />
                </div>
                <p className="text-sm text-body-text">{ground.sports.join(", ")}</p>
                <p className="text-sm text-secondary-text">
                  <span className="font-semibold text-heading">{formatMoney(ground.rate)}</span> per hour, {formatMoney(ground.peakRate)} from 6 PM
                </p>
                {ground.approval === "Rejected" && <Notice tone="error">{ground.rejectionReason}</Notice>}
                {ground.approval === "Pending" && (
                  <p className="text-xs text-secondary-text">
                    Sent on {formatDate(ground.submittedOn)}.{" "}
                    {ground.published ? "Players can still book it while Admin reviews your changes." : "Players cannot see it yet."}
                  </p>
                )}
                <div className="mt-auto flex flex-wrap gap-2 pt-1">
                  <Link href={`${TURF_ROUTES.groundEditor}?id=${ground.id}`} className={SECONDARY_BUTTON}>
                    {ground.approval === "Rejected" ? "Fix and resubmit" : "Edit ground"}
                  </Link>
                  {ground.published && (
                    <Link href={TURF_ROUTES.timeSlots} className={SECONDARY_BUTTON}>Time slots</Link>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

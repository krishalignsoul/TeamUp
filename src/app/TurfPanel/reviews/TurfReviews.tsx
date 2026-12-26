"use client";

import { useState } from "react";
import { EmptyState, INPUT_CLASS, PageHeader, Panel } from "@/components/PanelUI/PanelUI";
import { TURF_REVIEWS } from "@/content/TurfPanel/grounds";
import { formatDate } from "@/lib/turfPanel";
import { useTurfData } from "@/app/TurfPanel/layout/TurfDataProvider";

export default function TurfReviews() {
  const { grounds } = useTurfData();
  const [groundId, setGroundId] = useState("");
  const shown = TURF_REVIEWS.filter((item) => !groundId || item.groundId === groundId);
  const average = shown.length ? shown.reduce((total, item) => total + item.rating, 0) / shown.length : 0;

  return (
    <div className="space-y-4">
      <PageHeader title="Reviews" description="What players say about your grounds. Only reviews approved by Admin appear here.">
        <select aria-label="Ground" value={groundId} onChange={(event) => setGroundId(event.target.value)} className={`${INPUT_CLASS} w-52!`}>
          <option value="">All grounds</option>
          {grounds.filter((item) => item.published).map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
        </select>
      </PageHeader>

      {shown.length === 0 ? (
        <EmptyState title="No reviews yet" text="Reviews appear after players rate this ground and Admin approves them." />
      ) : (
        <div className="grid items-start gap-4 lg:grid-cols-12">
          <Panel title="Rating" className="lg:col-span-4">
            <p className="text-3xl font-bold text-heading">
              {average.toFixed(1)} <span className="text-sm font-medium text-secondary-text">out of 5, from {shown.length} reviews</span>
            </p>
            <ul className="mt-4 space-y-2.5">
              {[5, 4, 3, 2, 1].map((rating) => {
                const count = shown.filter((item) => item.rating === rating).length;
                return (
                  <li key={rating} className="flex items-center gap-3 text-xs text-secondary-text">
                    <span className="w-10 shrink-0">{rating} star</span>
                    <span className="h-2 flex-1 overflow-hidden rounded-full bg-background">
                      <span className="block h-full rounded-full bg-bright-emerald" style={{ width: `${(count / shown.length) * 100}%` }} />
                    </span>
                    <span className="w-4 shrink-0 text-right text-heading">{count}</span>
                  </li>
                );
              })}
            </ul>
          </Panel>

          <Panel title="Recent reviews" className="lg:col-span-8">
            <ul className="divide-y divide-border">
              {shown.map((item) => (
                <li key={item.id} className="py-4 first:pt-0 last:pb-0">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-sm font-semibold text-heading">{item.author}</p>
                    <Stars rating={item.rating} />
                  </div>
                  <p className="mt-1.5 text-sm text-body-text">{item.comment}</p>
                  <p className="mt-1.5 text-xs text-secondary-text">{grounds.find((ground) => ground.id === item.groundId)?.name}, {formatDate(item.date)}</p>
                </li>
              ))}
            </ul>
          </Panel>
        </div>
      )}
    </div>
  );
}

function Stars({ rating }: { rating: number }) {
  return (
    <span role="img" aria-label={`${rating} out of 5 stars`} className="flex gap-0.5">
      {[1, 2, 3, 4, 5].map((star) => (
        <svg key={star} aria-hidden="true" viewBox="0 0 24 24" className={`size-4 ${star <= rating ? "fill-warning" : "fill-border"}`}>
          <path d="m12 3 2.7 5.6 6.1.8-4.5 4.3 1.1 6.1L12 16.9l-5.4 2.9 1.1-6.1-4.5-4.3 6.1-.8L12 3Z" />
        </svg>
      ))}
    </span>
  );
}

"use client";

import { useState } from "react";
import { useCrmData } from "@/app/crm/layout/CrmDataProvider";

export default function NewDealDialog({ onClose }: { onClose: () => void }) {
  const { stages, addDeal } = useCrmData();
  const [dealName, setDealName] = useState("");
  const [dealAmount, setDealAmount] = useState("");
  const [dealStage, setDealStage] = useState("discovery");

  const handleCreateDeal = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const numeric = Number(dealAmount.replace(/[^\d.]/g, ""));
    if (!dealName.trim() || !numeric) return;

    addDeal(dealName.trim(), dealStage);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-dark-forest/70 p-4 backdrop-blur-sm">
      <form
        onSubmit={handleCreateDeal}
        className="w-full max-w-md rounded-2xl border border-border bg-card p-6 shadow-2xl"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-heading">New CRM Deal</h2>
          <button
            type="button"
            aria-label="Close modal"
            onClick={onClose}
            className="cursor-pointer rounded-lg px-2 py-1 text-sm text-secondary-text hover:text-heading"
          >
            ✕
          </button>
        </div>

        <div className="mt-4 space-y-3">
          <div>
            <label htmlFor="deal-name" className="block text-xs font-semibold text-secondary-text">
              Deal / Venue Name
            </label>
            <input
              id="deal-name"
              required
              value={dealName}
              onChange={(event) => setDealName(event.target.value)}
              placeholder="e.g. Greenfield Arena Corporate League"
              className="mt-1 h-10 w-full rounded-xl border border-border bg-background px-3 text-sm text-heading outline-none focus:border-emerald"
            />
          </div>
          <div>
            <label htmlFor="deal-amount" className="block text-xs font-semibold text-secondary-text">
              Estimated Value (₹)
            </label>
            <input
              id="deal-amount"
              required
              value={dealAmount}
              onChange={(event) => setDealAmount(event.target.value)}
              placeholder="e.g. 85000"
              className="mt-1 h-10 w-full rounded-xl border border-border bg-background px-3 text-sm text-heading outline-none focus:border-emerald"
            />
          </div>
          <div>
            <label htmlFor="deal-stage" className="block text-xs font-semibold text-secondary-text">
              Pipeline Stage
            </label>
            <select
              id="deal-stage"
              value={dealStage}
              onChange={(event) => setDealStage(event.target.value)}
              className="mt-1 h-10 w-full rounded-xl border border-border bg-background px-3 text-sm text-heading outline-none focus:border-emerald"
            >
              {stages.map((stage) => (
                <option key={stage.id} value={stage.id}>
                  {stage.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-5 flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-xl border border-border bg-background px-4 py-2 text-xs font-semibold text-secondary-text hover:text-heading"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="cursor-pointer rounded-xl bg-button-gradient px-4 py-2 text-xs font-bold text-white"
          >
            Create Deal
          </button>
        </div>
      </form>
    </div>
  );
}

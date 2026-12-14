"use client";

import type { FAQItemData } from "@/constants/data/LandingPanel/landing.types";

interface FAQItemProps {
  item: FAQItemData;
  isOpen: boolean;
  onToggle: () => void;
}

export default function FAQItem({ item, isOpen, onToggle }: FAQItemProps) {
  const headingId = `${item.id}-heading`;
  const panelId = `${item.id}-panel`;

  return (
    <div
      className={`liquid-glass rounded-[22px] transition-all ${
        isOpen ? "ring-1 ring-[#16a34a]/50" : ""
      }`}
    >
      <h2 id={headingId}>
        <button
          type="button"
          onClick={onToggle}
          aria-expanded={isOpen}
          aria-controls={panelId}
          className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left focus:outline-none focus-visible:rounded-[20px] focus-visible:ring-2 focus-visible:ring-[#16a34a]"
        >
          <div className="space-y-1">
            <span className="inline-block text-[11px] font-semibold uppercase tracking-wider text-[#16a34a]">
              {item.category}
            </span>
            <span className="block text-base font-bold text-[#0f1a14] sm:text-lg">
              {item.question}
            </span>
          </div>

          <span
            aria-hidden="true"
            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition-colors ${
              isOpen
                ? "border-[#16a34a] bg-[#e8f8ee] text-[#16a34a]"
                : "border-[#e3e8e4] bg-[#f6f8f5] text-[#4b6355]"
            }`}
          >
            {isOpen ? (
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={2.2} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 12h14" />
              </svg>
            ) : (
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={2.2} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 5v14m7-7H5" />
              </svg>
            )}
          </span>
        </button>
      </h2>

      <div
        id={panelId}
        role="region"
        aria-labelledby={headingId}
        className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out ${
          isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
        }`}
      >
        <div className="overflow-hidden">
          <p className="border-t border-[#e3e8e4] px-6 pb-6 pt-4 text-sm leading-relaxed text-[#4b6355] sm:text-base">
            {item.answer}
          </p>
        </div>
      </div>
    </div>
  );
}

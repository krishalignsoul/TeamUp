"use client";

import Link from "next/link";
import { useState } from "react";
import { LANDING_ROUTES } from "@/constants";
import FAQItem from "@/components/LandingPanel/Section/FAQ/FAQItem";
import { FAQ_ITEMS } from "@/constants/data/LandingPanel/faq";

export default function FAQ() {
  const [openId, setOpenId] = useState<string | null>(null);

  const handleToggle = (id: string) => {
    setOpenId((prevId) => (prevId === id ? null : id));
  };

  return (
    <section className="mx-auto max-w-6xl px-5 pb-24 pt-14 sm:px-6 lg:px-8">
      <div className="mb-12 text-center">
        <h1 className="text-3xl font-bold tracking-tight text-[#0f1a14] sm:text-4xl">
          Frequently Asked Questions
        </h1>
        <p className="mx-auto mt-3 max-w-2xl text-base leading-relaxed text-[#4b6355]">
          Answers to common questions about TeamUp, joining matches, turf discovery, and
          tournaments.
        </p>
      </div>

      <div className="space-y-4">
        {FAQ_ITEMS.map((item) => (
          <FAQItem
            key={item.id}
            item={item}
            isOpen={openId === item.id}
            onToggle={() => handleToggle(item.id)}
          />
        ))}
      </div>

      <div className="mt-12 flex flex-col items-center justify-between gap-4 rounded-[24px] border border-[#e3e8e4] bg-white p-6 sm:flex-row">
        <div>
          <h2 className="text-base font-bold text-[#0f1a14]">Want to explore the showcase?</h2>
          <p className="mt-1 text-sm text-[#4b6355]">
            Head back to the TeamUp Home page to preview matches, turfs, tournaments, and reviews.
          </p>
        </div>
        <Link
          href={LANDING_ROUTES.HOME}
          className="inline-flex shrink-0 items-center gap-2 rounded-[14px] bg-[#16a34a] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#15803d]"
        >
          Back to Home
        </Link>
      </div>
    </section>
  );
}

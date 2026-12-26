"use client";

import { catchError, type ErrorInfo } from "next/error";
import { listingLabels } from "@/content/LandingPanel/Home/listings";

/** Keeps one failed section from taking the whole page down. */
function SectionError({ name }: { name: string }, { retry }: ErrorInfo) {
  return (
    <div role="alert" className="mx-auto max-w-6xl px-5 py-20 sm:px-6 lg:px-8">
      <div className="rounded-[24px] border border-[#e8c9bd] bg-[#fdf6f2] px-6 py-12 sm:px-10">
        <h2 className="text-xl font-bold text-[#0f1a14]">
          {listingLabels.failed} {name}
        </h2>
        <p className="mt-2 text-base text-[#4b6355]">{listingLabels.failedHint}</p>
        <button
          type="button"
          onClick={() => retry()}
          className="mt-5 rounded-full bg-[#0b1f14] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#163a26]"
        >
          {listingLabels.retry}
        </button>
      </div>
    </div>
  );
}

export default catchError(SectionError);

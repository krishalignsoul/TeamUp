import Link from "next/link";
import { listingLabels } from "@/content/LandingPanel/Home/listings";

interface EmptyStateProps {
  title: string;
  description: string;
  action?: { label: string; href: string };
  dark?: boolean;
}

export function EmptyState({ title, description, action, dark }: EmptyStateProps) {
  return (
    <div
      className={`rounded-[24px] border border-dashed px-6 py-14 sm:px-10 ${
        dark ? "border-white/25 text-[#ccd7ce]" : "border-[#b9c7be] text-[#4b6355]"
      }`}
    >
      <h3 className={`text-xl font-bold ${dark ? "text-[#f5f4ee]" : "text-[#0f1a14]"}`}>{title}</h3>
      <p className="mt-2 max-w-[52ch] text-base leading-relaxed">{description}</p>
      {action && (
        <Link
          href={action.href}
          className={`mt-5 inline-block py-1 text-sm font-semibold underline underline-offset-4 ${
            dark ? "text-[#a3e635] decoration-[#a3e635]/40" : "text-[#166534] decoration-[#15803d]/40"
          }`}
        >
          {action.label}
        </Link>
      )}
    </div>
  );
}

/** Same outer size as the section it stands in for, so nothing jumps when the content arrives. */
export function SectionSkeleton({ dark, rows = 3 }: { dark?: boolean; rows?: number }) {
  const block = dark ? "bg-white/10" : "bg-[#dfe6e1]";

  return (
    <div role="status" className={`py-20 sm:py-28 ${dark ? "bg-[#0b1f14]" : ""}`}>
      <span className="sr-only">{listingLabels.loading}</span>
      <div className="mx-auto max-w-6xl animate-pulse px-5 motion-reduce:animate-none sm:px-6 lg:px-8">
        <div className={`h-12 w-3/4 max-w-lg rounded-xl ${block}`} />
        <div className={`mt-5 h-5 w-1/2 max-w-sm rounded-lg ${block}`} />
        <div className="mt-12 space-y-4">
          {Array.from({ length: rows }, (_, idx) => (
            <div key={idx} className={`h-32 rounded-[24px] ${block}`} />
          ))}
        </div>
      </div>
    </div>
  );
}

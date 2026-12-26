import { SHOWS_DEMO_RECORDS } from "@/lib/landingPanel";
import { listingLabels } from "@/content/LandingPanel/Home/listings";

interface SectionHeadingProps {
  level?: "h1" | "h2";
  title: string;
  description?: string;
  /** Marks sections that list turfs, matches or tournaments while those are demo records. */
  listsRecords?: boolean;
  dark?: boolean;
  children?: React.ReactNode;
}

export default function SectionHeading({ level: Heading = "h2", title, description, listsRecords, dark, children }: SectionHeadingProps) {
  return (
    <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
      <div>
        <Heading
          className={`max-w-[15ch] text-balance text-5xl font-medium leading-[.94] tracking-[-.06em] md:text-7xl lg:text-8xl ${
            dark ? "text-[#f5f4ee]" : "text-[#0f1a14]"
          }`}
        >
          {title}
        </Heading>
        {description && (
          <p className={`mt-5 max-w-[56ch] text-pretty text-base leading-relaxed ${dark ? "text-[#ccd7ce]" : "text-[#4b6355]"}`}>
            {description}
          </p>
        )}
      </div>
      <div className="flex shrink-0 flex-wrap items-center gap-4">
        {listsRecords && SHOWS_DEMO_RECORDS && (
          <span
            className={`rounded-full border px-3 py-1 text-xs font-medium ${
              dark ? "border-white/25 text-[#ccd7ce]" : "border-[#c9d3cc] text-[#4b6355]"
            }`}
          >
            {listingLabels.demo}
          </span>
        )}
        {children}
      </div>
    </div>
  );
}

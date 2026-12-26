import Link from "next/link";
import SectionHeading from "@/components/SectionHeading/SectionHeading";
import { EmptyState } from "@/components/SectionState/SectionState";
import TurfCard from "@/components/TurfCard/TurfCard";
import { ROUTES } from "@/constants/routes";
import { listingLabels, turfsPage } from "@/content/LandingPanel/Home/listings";
import { SPORT_CATEGORIES } from "@/content/LandingPanel/Home/sports";
import { getTurfs } from "@/lib/landingPanel";
import { getAreas, playsCategory } from "@/lib/sports";

const filterHref = (sport?: string, area?: string) => {
  const query = new URLSearchParams();
  if (sport) query.set("sport", sport);
  if (area) query.set("area", area);
  return query.size ? `${ROUTES.turfs}?${query}` : ROUTES.turfs;
};

/** The filters live in the address, so a filtered list can be linked to and shared. */
export default async function TurfDirectory({ searchParams }: Pick<PageProps<"/LandingPanel/turfs">, "searchParams">) {
  const [params, turfs] = await Promise.all([searchParams, getTurfs()]);
  const areas = getAreas(turfs);
  const sport = SPORT_CATEGORIES.find((item) => item.id === params.sport)?.id;
  const area = areas.find((item) => item === params.area);
  const shown = turfs.filter((turf) => (!sport || playsCategory(turf, sport)) && (!area || turf.area === area));

  const filters = [
    {
      label: turfsPage.sport,
      options: [
        { label: listingLabels.allSports, active: !sport, href: filterHref(undefined, area) },
        ...SPORT_CATEGORIES.map((item) => ({ label: item.name, active: item.id === sport, href: filterHref(item.id, area) })),
      ],
    },
    {
      label: turfsPage.area,
      options: [
        { label: listingLabels.allAreas, active: !area, href: filterHref(sport) },
        ...areas.map((item) => ({ label: item, active: item === area, href: filterHref(sport, item) })),
      ],
    },
  ];

  return (
    <section className="mx-auto max-w-6xl px-5 pb-24 pt-16 sm:px-6 lg:px-8">
      <SectionHeading level="h1" title={turfsPage.title} description={turfsPage.description} listsRecords={turfs.length > 0} />

      <div className="mt-10 space-y-4 border-y border-[#d5e0d9] py-6">
        {filters
          .filter((filter) => filter.options.length > 1)
          .map((filter) => (
            <nav key={filter.label} aria-label={filter.label} className="flex flex-col gap-2 sm:flex-row sm:items-baseline sm:gap-4">
              <span className="w-12 shrink-0 text-sm font-bold text-[#0f1a14]">{filter.label}</span>
              <ul className="flex flex-wrap gap-2">
                {filter.options.map((option) => (
                  <li key={option.label}>
                    <Link
                      href={option.href}
                      scroll={false}
                      aria-current={option.active ? "true" : undefined}
                      className={`block rounded-full border px-4 py-2 text-sm font-medium transition-colors ${
                        option.active
                          ? "border-[#0b1f14] bg-[#0b1f14] text-white"
                          : "border-[#c9d3cc] bg-white text-[#0f1a14] hover:border-[#0b1f14]"
                      }`}
                    >
                      {option.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
      </div>

      <p role="status" className="mt-8 text-sm text-[#4b6355]">
        {shown.length} {shown.length === 1 ? turfsPage.result : turfsPage.results}
      </p>

      {shown.length > 0 ? (
        <ul className="mt-5 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {shown.map((turf) => (
            <li key={turf.id}>
              <TurfCard turf={turf} />
            </li>
          ))}
        </ul>
      ) : (
        <div className="mt-5">
          <EmptyState
            title={turfsPage.emptyTitle}
            description={turfsPage.emptyDescription}
            action={sport || area ? { label: turfsPage.clear, href: ROUTES.turfs } : undefined}
          />
        </div>
      )}
    </section>
  );
}

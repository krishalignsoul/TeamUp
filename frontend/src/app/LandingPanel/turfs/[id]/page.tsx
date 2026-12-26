import type { Metadata } from "next";
import { Suspense } from "react";
import SectionBoundary from "@/components/SectionState/SectionBoundary";
import { SectionSkeleton } from "@/components/SectionState/SectionState";
import { turfsPage } from "@/content/LandingPanel/Home/listings";
import { getTurfs } from "@/lib/landingPanel";
import TurfDetails from "./TurfDetails";

type TurfPageProps = PageProps<"/LandingPanel/turfs/[id]">;

/** Next needs at least one address to prepare; any other turf is still built when it is first opened. */
export async function generateStaticParams() {
  const turfs = await getTurfs();
  return turfs.length > 0 ? turfs.map((turf) => ({ id: turf.id })) : [{ id: "none" }];
}

export async function generateMetadata({ params }: TurfPageProps): Promise<Metadata> {
  const { id } = await params;
  const turf = (await getTurfs()).find((item) => item.id === id);
  return { title: `${turf?.name ?? turfsPage.notFound} — TeamUp`, description: turf?.description };
}

export default function TurfPage({ params }: TurfPageProps) {
  return (
    <SectionBoundary name="this turf">
      <Suspense fallback={<SectionSkeleton />}>
        <TurfDetails params={params} />
      </Suspense>
    </SectionBoundary>
  );
}

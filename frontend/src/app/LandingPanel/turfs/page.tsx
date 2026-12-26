import type { Metadata } from "next";
import { Suspense } from "react";
import SectionBoundary from "@/components/SectionState/SectionBoundary";
import { SectionSkeleton } from "@/components/SectionState/SectionState";
import { turfsMetadata } from "@/content/LandingPanel/Home/listings";
import TurfDirectory from "./TurfDirectory";

export const metadata: Metadata = turfsMetadata;

export default function TurfsPage({ searchParams }: PageProps<"/LandingPanel/turfs">) {
  return (
    <SectionBoundary name="turfs">
      <Suspense fallback={<SectionSkeleton />}>
        <TurfDirectory searchParams={searchParams} />
      </Suspense>
    </SectionBoundary>
  );
}

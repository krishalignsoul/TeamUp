import { EmptyState } from "@/components/SectionState/SectionState";
import { ROUTES } from "@/constants/routes";
import { turfsPage } from "@/content/LandingPanel/Home/listings";

export default function TurfNotFound() {
  return (
    <div className="mx-auto max-w-6xl px-5 py-24 sm:px-6 lg:px-8">
      <EmptyState
        title={turfsPage.notFound}
        description={turfsPage.notFoundDescription}
        action={{ label: turfsPage.clear, href: ROUTES.turfs }}
      />
    </div>
  );
}

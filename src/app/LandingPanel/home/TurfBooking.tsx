import { EyeButton } from "@/components/Button/EyeButton";
import SectionHeading from "@/components/SectionHeading/SectionHeading";
import { EmptyState } from "@/components/SectionState/SectionState";
import { ROUTES } from "@/constants/routes";
import { turfBooking } from "@/content/LandingPanel/Home/turfs";
import { getTurfs } from "@/lib/landingPanel";
import TurfGate from "./TurfGate";

export default async function TurfBooking() {
  const turfs = await getTurfs();

  return (
    <section id="turf-booking" className="scroll-mt-16 overflow-hidden bg-[#eef1ea] pt-20 sm:pt-28">
      <div className="mx-auto max-w-6xl px-5 sm:px-6 lg:px-8">
        <SectionHeading title={turfBooking.title} description={turfBooking.description} listsRecords={turfs.length > 0}>
          <EyeButton label={turfBooking.viewAll} href={ROUTES.turfs} variant="outline" />
        </SectionHeading>

        {turfs.length === 0 && (
          <div className="py-12 sm:pb-28">
            <EmptyState
              title={turfBooking.emptyTitle}
              description={turfBooking.emptyDescription}
              action={{ label: turfBooking.emptyAction, href: ROUTES.signup }}
            />
          </div>
        )}
      </div>
      {turfs.length > 0 && <TurfGate turfs={turfs} />}
    </section>
  );
}

import { ABOUT_INTRO, introLabels } from "@/content/LandingPanel/About/companyIntro";

export default function CompanyIntro() {
  return (
    <section className="mx-auto max-w-6xl px-5 pb-16 pt-14 sm:px-6 lg:px-8">
      <div className="max-w-3xl">
        <h1 className="text-3xl font-bold tracking-tight text-[#0f1a14] sm:text-4xl">
          {ABOUT_INTRO.headline}
        </h1>
        <p className="mt-4 text-base leading-relaxed text-[#4b6355] sm:text-lg">
          {ABOUT_INTRO.description}
        </p>
        <p className="mt-3 text-sm leading-relaxed text-[#6b8576] sm:text-base">
          {ABOUT_INTRO.purpose}
        </p>
      </div>

      <div className="mt-12 grid gap-6 md:grid-cols-2">
        <div className="rounded-[24px] border border-[#e3e8e4] bg-white p-6 sm:p-8">
          <span className="text-xs font-semibold uppercase tracking-widest text-[#16a34a]">
            {introLabels.missionLabel}
          </span>
          <h2 className="mt-2 text-xl font-bold text-[#0f1a14]">{introLabels.missionTitle}</h2>
          <p className="mt-3 text-sm leading-relaxed text-[#4b6355] sm:text-base">
            {ABOUT_INTRO.mission}
          </p>
        </div>

        <div className="rounded-[24px] border border-[#e3e8e4] bg-white p-6 sm:p-8">
          <span className="text-xs font-semibold uppercase tracking-widest text-[#2563eb]">
            {introLabels.visionLabel}
          </span>
          <h2 className="mt-2 text-xl font-bold text-[#0f1a14]">{introLabels.visionTitle}</h2>
          <p className="mt-3 text-sm leading-relaxed text-[#4b6355] sm:text-base">
            {ABOUT_INTRO.vision}
          </p>
        </div>
      </div>
    </section>
  );
}

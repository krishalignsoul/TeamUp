import { COMPANY_HISTORY } from "@/content/LandingPanel/About/companyHistory";

export default function CompanyHistory() {
  return (
    <section className="bg-[#f6f8f5] py-16 sm:py-20">
      <div className="mx-auto max-w-6xl px-5 sm:px-6 lg:px-8">
        <div className="mb-12">
          <span className="text-xs font-semibold uppercase tracking-widest text-[#16a34a]">
            Journey &amp; Roadmap
          </span>
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-[#0f1a14] sm:text-4xl">
            Company History
          </h2>
          <p className="mt-3 text-sm text-[#4b6355] sm:text-base">
            How the TeamUp idea started, the coordination challenges it aims to solve, our
            development journey, and future goals (editable placeholder milestones).
          </p>
        </div>

        <ol className="relative space-y-8 border-l-2 border-[#d5ddd7] pl-6 sm:pl-8">
          {COMPANY_HISTORY.map((milestone) => (
            <li key={milestone.id} className="relative">
              <span
                aria-hidden="true"
                className={`absolute -left-[33px] top-2 flex h-4 w-4 items-center justify-center rounded-full border-2 sm:-left-[41px] ${
                  milestone.isFutureGoal
                    ? "border-[#f97316] bg-[#fff1e6]"
                    : "border-[#16a34a] bg-[#e8f8ee]"
                }`}
              />
              <div
                className={`rounded-[20px] border p-6 ${
                  milestone.isFutureGoal
                    ? "border-[#fed7aa] bg-[#fff7ed]"
                    : "border-[#e3e8e4] bg-white"
                }`}
              >
                <span
                  className={`text-xs font-semibold uppercase tracking-wider ${
                    milestone.isFutureGoal ? "text-[#c2410c]" : "text-[#16a34a]"
                  }`}
                >
                  {milestone.phase}
                </span>
                <h3 className="mt-1.5 text-lg font-bold text-[#0f1a14]">{milestone.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#4b6355]">
                  {milestone.description}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

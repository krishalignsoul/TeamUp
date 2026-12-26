import { whyTeamUp } from "@/content/LandingPanel/Home/introduction";
import RoleSwitch from "./RoleSwitch";

export default function WhyTeamUp() {
  return (
    <section id="why-teamup" className="scroll-mt-16 bg-white py-20 sm:py-28">
      <div className="mx-auto max-w-6xl px-5 sm:px-6 lg:px-8">
        <h2 className="max-w-[17ch] text-balance text-4xl font-medium leading-none tracking-[-.05em] text-[#0f1a14] md:text-6xl">{whyTeamUp.title}</h2>
        <p className="mt-5 max-w-[56ch] text-base leading-relaxed text-[#4b6355]">{whyTeamUp.description}</p>

        <RoleSwitch />

        <div className="mt-20 grid gap-5 lg:grid-cols-[1fr_1.7fr] lg:gap-16">
          <div>
            <h3 className="text-xl font-bold text-[#0f1a14]">{whyTeamUp.nextTitle}</h3>
            <p className="mt-1 text-sm text-[#4b6355]">{whyTeamUp.nextNote}</p>
          </div>
          <ul className="flex flex-wrap gap-2.5 self-start">
            {whyTeamUp.next.map((idea) => (
              <li key={idea} className="rounded-full border border-dashed border-[#8fa598] px-4 py-2 text-sm text-[#4b6355]">
                {idea}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

import { hostMatch } from "@/content/LandingPanel/Home/hostMatch";
import { getTurfs } from "@/lib/landingPanel";
import MatchBuilder from "./MatchBuilder";
import styles from "./MatchBuilder.module.css";

export default async function HostMatch() {
  const turfs = await getTurfs();

  return (
    <section id="squad-up" className={`${styles.clay} scroll-mt-16 overflow-hidden py-20 text-white sm:py-28`}>
      <div className="relative mx-auto max-w-6xl px-5 sm:px-6 lg:px-8">
        <h2 className="max-w-[14ch] text-balance text-5xl font-medium leading-[.95] tracking-[-.06em] text-white md:text-8xl">{hostMatch.title}</h2>
        <p className="mt-6 max-w-[46ch] text-lg leading-relaxed">{hostMatch.description}</p>

        <MatchBuilder turfs={turfs} />

        <div className="mt-16 grid gap-6 border-t-4 border-white pt-6 lg:grid-cols-[1fr_3fr]">
          <h3 className="text-base font-bold">{hostMatch.after}</h3>
          <ul className="grid gap-6 sm:grid-cols-3">
            {hostMatch.steps.map((step) => (
              <li key={step.id}>
                <h4 className="text-lg font-bold">{step.title}</h4>
                <p className="mt-1 text-base leading-relaxed">{step.description}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

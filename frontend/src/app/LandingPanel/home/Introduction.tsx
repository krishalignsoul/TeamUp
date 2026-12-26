import Image from "next/image";
import { ASSETS } from "@/constants/assets";
import { introduction, STEPS } from "@/content/LandingPanel/Home/introduction";
import styles from "./Introduction.module.css";
import PitchRun from "./PitchRun";

export default function Introduction() {
  return (
    <section id="introduction" className={`${styles.pitch} scroll-mt-16 overflow-hidden py-20 text-white sm:py-28`}>
      <div className="relative mx-auto max-w-6xl px-5 sm:px-6 lg:px-8">
        <h2 className="max-w-[12ch] text-balance text-5xl font-medium leading-[.94] tracking-[-.06em] text-white md:text-7xl lg:text-8xl">
          {introduction.title}
        </h2>

        <Image src={ASSETS.GEAR.KIT} alt="" width={1560} height={915} sizes="(max-width: 1024px) 118vw, 690px" className={styles.kit} />

        <PitchRun>
          <ol className={styles.steps}>
            {STEPS.map((step, idx) => (
              <li key={step.id} className={styles.step}>
                <span aria-hidden="true" className={styles.number}>
                  {idx + 1}
                </span>
                <h3 className="text-4xl font-medium leading-none tracking-[-.05em] lg:text-5xl">{step.title}</h3>
                <p className="mt-3 max-w-[26ch] text-pretty text-lg leading-snug">{step.description}</p>
              </li>
            ))}
          </ol>
        </PitchRun>
      </div>
    </section>
  );
}

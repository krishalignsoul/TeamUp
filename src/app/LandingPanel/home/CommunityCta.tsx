import Image from "next/image";
import { EyeButton } from "@/components/Button/EyeButton";
import { ROUTES } from "@/constants/routes";
import { closing } from "@/content/LandingPanel/Home/introduction";
import styles from "./CommunityCta.module.css";
import InView from "./InView";

/** The rooftop is dark until you get there, then its floodlights come on. */
export default function CommunityCta() {
  return (
    <section id="join" className="scroll-mt-16 bg-[#050d09] text-white">
      <InView amount={0.35} className={styles.rooftop}>
        <Image src={closing.image} alt="" fill sizes="100vw" className={styles.photo} />
        <div aria-hidden="true" className={styles.flare} />
        <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-[#050d09]/95 via-[#050d09]/35 to-[#050d09]/20" />
        <div className="relative mx-auto flex min-h-[100svh] w-full max-w-[1400px] flex-col justify-end px-5 pb-14 pt-40 sm:px-8 sm:pb-16">
          <h2 className={styles.title}>{closing.title}</h2>
          <div className="mt-9 flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-end">
            <p className="max-w-[56ch] text-lg leading-relaxed text-[#eef3ef]">{closing.description}</p>
            <EyeButton label={closing.cta} href={ROUTES.signup} className="shrink-0 px-9 py-4 text-lg" />
          </div>
        </div>
      </InView>
    </section>
  );
}

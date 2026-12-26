import Image from "next/image";
import Link from "next/link";
import { ROUTES } from "@/constants/routes";
import { SPORT_CATEGORIES, sportsSection } from "@/content/LandingPanel/Home/sports";
import { getTurfs } from "@/lib/landingPanel";
import { playsCategory } from "@/lib/sports";
import InView from "./InView";
import styles from "./SportsCategories.module.css";

const countLabel = (count: number) => {
  if (count === 0) return sportsSection.none;
  return `${count} ${count === 1 ? sportsSection.turf : sportsSection.turfs}`;
};

/** Six full grounds at night, seen from the air. The floodlights come on ground by ground. */
export default async function SportsCategories() {
  const turfs = await getTurfs();

  return (
    <section id="sports" className={`${styles.night} scroll-mt-16 overflow-hidden pt-20 text-[#f5f4ee] sm:pt-28`}>
      <div className="relative z-10 mx-auto max-w-6xl px-5 sm:px-6 lg:px-8">
        <h2 className="max-w-[12ch] text-balance text-5xl font-medium leading-[.92] tracking-[-.06em] text-[#f5f4ee] md:text-8xl">
          {sportsSection.title}
        </h2>
        <p className="mt-6 max-w-[46ch] text-balance text-lg leading-relaxed text-[#c4d0c8]">{sportsSection.description}</p>
      </div>

      <InView className={styles.stage}>
        <ul className={styles.grounds}>
          {SPORT_CATEGORIES.map((sport, idx) => (
            <li key={sport.id} className={styles.plot} data-sport={sport.id} style={{ "--order": idx } as React.CSSProperties}>
              <Link href={`${ROUTES.turfs}?sport=${sport.id}`} className={styles.link}>
                <span className={styles.ground}>
                  <Image {...sport.ground} alt="" sizes="(max-width: 767px) 110vw, (max-width: 1400px) 48vw, 660px" className={styles.view} />
                  <Image src={sport.gear} alt="" width={860} height={656} sizes="120px" className={styles.gear} />
                </span>
                <span className={styles.sign}>
                  <span className={styles.name}>{sport.name}</span>
                  <span className={styles.count}>{countLabel(turfs.filter((turf) => playsCategory(turf, sport.id)).length)}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </InView>
    </section>
  );
}

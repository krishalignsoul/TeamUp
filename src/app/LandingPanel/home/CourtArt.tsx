import type { ReactNode } from "react";
import type { SportCategoryId } from "@/content/LandingPanel/landing.types";
import styles from "./CourtArt.module.css";

const FIELD_SPORTS: SportCategoryId[] = ["football", "cricket"];

interface Court {
  width: number;
  height: number;
  surface: string;
  art: ReactNode;
}

const COURTS: Record<SportCategoryId, Court> = {
  football: {
    width: 1050,
    height: 680,
    surface: "#2a7a36",
    art: (
      <>
        {[0, 2, 4, 6, 8].map((stripe) => (
          <rect key={stripe} x={stripe * 105} width="105" height="680" stroke="none" fill="#fff" fillOpacity=".07" />
        ))}
        <rect x="35" y="35" width="980" height="610" />
        <path d="M525 35V645" />
        <circle cx="525" cy="340" r="86" />
        <path d="M35 150H190V530H35M35 250H87V430H35M190 272A86 86 0 0 1 190 408" />
        <path d="M1015 150H860V530H1015M1015 250H963V430H1015M860 272A86 86 0 0 0 860 408" />
      </>
    ),
  },
  cricket: {
    width: 700,
    height: 700,
    surface: "#3f8233",
    art: (
      <>
        <circle cx="350" cy="350" r="322" />
        <rect x="190" y="165" width="320" height="370" rx="160" strokeDasharray="14 12" />
        <rect x="312" y="215" width="76" height="270" className="fill-[#cdb27e]" stroke="none" />
        <path d="M312 245H388M312 455H388M326 228V245M374 228V245M326 455V472M374 455V472" />
      </>
    ),
  },
  badminton: {
    width: 305,
    height: 670,
    surface: "#0f6b5c",
    art: (
      <>
        <rect x="24" y="24" width="257" height="622" />
        <path d="M43 24V646M262 24V646M24 58H281M24 612H281M24 243H281M24 427H281M152 24V243M152 427V646" />
        <path d="M12 335H293" strokeDasharray="5 4" />
      </>
    ),
  },
  basketball: {
    width: 560,
    height: 300,
    surface: "#c58a4e",
    art: (
      <>
        <path d="M15 101H131V199H15ZM545 101H429V199H545Z" className="fill-[#0b4a35]" />
        <rect x="15" y="15" width="530" height="270" />
        <path d="M280 15V285M131 114A36 36 0 0 1 131 186M429 114A36 36 0 0 0 429 186" />
        <circle cx="280" cy="150" r="36" />
        <path d="M15 33H75A135 135 0 0 1 75 267H15M545 33H485A135 135 0 0 0 485 267H545" />
        <circle cx="46" cy="150" r="6" />
        <circle cx="514" cy="150" r="6" />
      </>
    ),
  },
  volleyball: {
    width: 600,
    height: 300,
    surface: "#1f5f8b",
    art: (
      <>
        <rect x="60" y="30" width="480" height="240" className="fill-[#d9793f]" />
        <path d="M220 30V270M380 30V270" />
        <path d="M300 14V286" strokeDasharray="5 4" />
      </>
    ),
  },
  other: {
    width: 600,
    height: 300,
    surface: "#1d3fa8",
    art: (
      <>
        <rect x="14" y="14" width="572" height="272" />
        <path d="M91 14V286M509 14V286M91 150H509" />
        <path d="M300 4V296" strokeDasharray="5 4" />
      </>
    ),
  },
};

export const getCourtRatio = (id: SportCategoryId) => COURTS[id].width / COURTS[id].height;

/** The playing area seen from above, in its real proportions, with the grain of its surface on top. */
export default function CourtArt({ id }: { id: SportCategoryId }) {
  const { width, height, surface, art } = COURTS[id];

  return (
    <div aria-hidden="true" className="relative size-full overflow-hidden rounded-[inherit]" style={{ backgroundColor: surface }}>
      <svg viewBox={`0 0 ${width} ${height}`} className="absolute inset-0 size-full">
        <g fill="none" stroke="#fff" strokeOpacity=".9" strokeWidth={height > 400 ? 5 : 4}>
          {art}
        </g>
      </svg>
      <span className={`${styles.grain} ${id === "basketball" ? styles.wood : styles[FIELD_SPORTS.includes(id) ? "grass" : "acrylic"]}`} />
      <span className={styles.light} />
    </div>
  );
}

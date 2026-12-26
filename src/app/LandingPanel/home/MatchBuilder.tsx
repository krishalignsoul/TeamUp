"use client";

import Image from "next/image";
import { useState } from "react";
import { EyeButton } from "@/components/Button/EyeButton";
import { ASSETS } from "@/constants/assets";
import { ROUTES } from "@/constants/routes";
import { HOST_GEAR, hostMatch } from "@/content/LandingPanel/Home/hostMatch";
import { SPORT_CATEGORIES } from "@/content/LandingPanel/Home/sports";
import type { PublicTurf, SportCategoryId } from "@/content/LandingPanel/landing.types";
import { playsCategory } from "@/lib/sports";
import { formatMoney } from "@/lib/turfPanel";
import CourtArt, { getCourtRatio } from "./CourtArt";
import styles from "./MatchBuilder.module.css";
import SelectField from "./SelectField";

const PLAYERS = { min: 2, max: 22, step: 1 };
const FEE = { min: 0, max: 1000, step: 10 };
const SPORTS = SPORT_CATEGORIES.filter((sport) => sport.id !== "other");

/** Where each player stands, in percent of the court. Player 0 is the host. */
function getPositions(sport: SportCategoryId, players: number) {
  if (sport === "cricket") {
    // Batter and bowler in the middle, everyone else in the field
    return Array.from({ length: players }, (_, idx) => {
      if (idx < 2) return { x: 50, y: idx === 0 ? 67 : 33 };
      const angle = ((idx - 2) / Math.max(players - 2, 1)) * Math.PI * 2 + 0.5;
      const reach = idx % 2 === 0 ? 38 : 27;
      return { x: 50 + Math.cos(angle) * reach, y: 50 + Math.sin(angle) * reach };
    });
  }

  const isUpright = getCourtRatio(sport) < 1;
  return Array.from({ length: players }, (_, idx) => {
    const isHome = idx % 2 === 0;
    const team = isHome ? Math.ceil(players / 2) : Math.floor(players / 2);
    const place = Math.floor(idx / 2);
    // Lines of up to four, the host's line nearest the middle
    const lines = Math.ceil(team / 4);
    const line = place % lines;
    const inLine = Math.floor(team / lines) + (line < team % lines ? 1 : 0);
    const along = 50 - (lines === 1 ? 20 : 11 + (line * 29) / (lines - 1));
    const across = ((Math.floor(place / lines) + 0.5) / inLine) * 84 + 8;
    const main = isHome ? along : 100 - along;
    return isUpright ? { x: across, y: 100 - main } : { x: main, y: across };
  });
}

export default function MatchBuilder({ turfs }: { turfs: PublicTurf[] }) {
  const [sportId, setSportId] = useState(SPORTS[0].id);
  const [turfId, setTurfId] = useState("");
  const [players, setPlayers] = useState(10);
  const [fee, setFee] = useState(100);

  const sport = SPORTS.find((item) => item.id === sportId) ?? SPORTS[0];
  const sportTurfs = turfs.filter((turf) => playsCategory(turf, sport.id));
  const turf = sportTurfs.find((item) => item.id === turfId);
  const ratio = getCourtRatio(sport.id);

  return (
    <>
      <div aria-hidden="true" className={styles.arrival}>
        <Image key={sport.id} src={HOST_GEAR[sport.id] ?? ""} alt="" width={960} height={888} sizes="(max-width: 768px) 320px, 660px" className={styles.gear} />
      </div>

      <div className="relative mt-12 grid items-start gap-12 lg:grid-cols-[340px_1fr] lg:gap-14">
        <div className="space-y-8">
          <fieldset>
            <legend className="text-sm font-bold">{hostMatch.sport}</legend>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {SPORTS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={item.id === sport.id}
                  onClick={() => setSportId(item.id)}
                  className={`rounded-full border-2 border-white px-4 py-2 text-sm font-semibold transition-colors ${
                    item.id === sport.id ? "bg-white text-[#7a2a10]" : "hover:bg-white/15"
                  }`}
                >
                  {item.name}
                </button>
              ))}
            </div>
          </fieldset>

          <SelectField
            label={hostMatch.turf}
            value={turf?.id ?? ""}
            options={[{ value: "", label: hostMatch.anyTurf }, ...sportTurfs.map((item) => ({ value: item.id, label: item.name }))]}
            onChange={setTurfId}
            className="bg-white focus-visible:ring-white focus-visible:ring-offset-[#a9431c]"
          />

          <div className="grid grid-cols-2 gap-6">
            <Stepper label={hostMatch.players} value={players} text={String(players)} range={PLAYERS} onChange={setPlayers} />
            <Stepper label={hostMatch.fee} value={fee} text={formatMoney(fee)} range={FEE} onChange={setFee} />
          </div>
        </div>

        {/* Set out the way a coach does it: one training cone for every player */}
        <div>
          <div className={styles.surface}>
            <div className={styles.court} style={{ aspectRatio: ratio, borderRadius: sport.id === "cricket" ? "50%" : 4, "--ratio": ratio } as React.CSSProperties}>
              <CourtArt id={sport.id} />
              {getPositions(sport.id, players).map((position, idx) => (
                <span
                  key={idx}
                  aria-hidden="true"
                  className={styles.cone}
                  data-host={idx === 0}
                  style={{ left: `${position.x}%`, top: `${position.y}%`, transitionDelay: `${idx * 14}ms` }}
                >
                  <Image src={idx === 0 ? ASSETS.GEAR.CONE_LIME : idx % 2 === 0 ? ASSETS.GEAR.CONE_WHITE : ASSETS.GEAR.CONE_BLUE} alt="" fill sizes="96px" />
                  <span className={styles.number}>{idx === 0 ? hostMatch.you : idx + 1}</span>
                </span>
              ))}
            </div>
          </div>

          <div className="mt-8 flex flex-wrap items-end justify-between gap-6">
            <div>
              <p className="text-4xl font-medium leading-none tracking-[-.05em] sm:text-5xl">
                {sport.name} {hostMatch.match}
              </p>
              <p className="mt-3 text-lg">{turf ? `${turf.name}, ${turf.area}` : hostMatch.anyTurf}</p>
              <p aria-live="polite" className="text-lg font-semibold">
                {players} {hostMatch.places}, {fee === 0 ? hostMatch.free.toLowerCase() : `${formatMoney(fee)} ${hostMatch.each}`}
              </p>
            </div>
            <div className="shrink-0">
              <EyeButton label={hostMatch.cta} href={ROUTES.signup} variant="outline" className="border-transparent px-8 py-4 text-base" />
              <p className="mt-2.5 text-sm">{hostMatch.preview}</p>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

interface StepperProps {
  label: string;
  value: number;
  text: string;
  range: { min: number; max: number; step: number };
  onChange: (value: number) => void;
}

function Stepper({ label, value, text, range, onChange }: StepperProps) {
  const buttons = [
    { sign: "−", name: hostMatch.less, next: value - range.step },
    { sign: "+", name: hostMatch.more, next: value + range.step },
  ];

  return (
    <div role="group" aria-label={label}>
      <p className="text-sm font-bold">{label}</p>
      <p aria-live="polite" className="mt-1 text-5xl font-medium tabular-nums tracking-[-.05em]">
        {text}
      </p>
      <div className="mt-3 flex gap-2">
        {buttons.map((button) => (
          <button
            key={button.sign}
            type="button"
            aria-label={`${button.name} ${label.toLowerCase()}`}
            disabled={button.next < range.min || button.next > range.max}
            onClick={() => onChange(button.next)}
            className="flex size-12 items-center justify-center rounded-full border-2 border-white text-xl font-bold transition-colors hover:bg-white hover:text-[#7a2a10] disabled:pointer-events-none disabled:opacity-35"
          >
            {button.sign}
          </button>
        ))}
      </div>
    </div>
  );
}

"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ASSETS } from "@/constants/assets";
import { ROUTES } from "@/constants/routes";
import { listingLabels } from "@/content/LandingPanel/Home/listings";
import { turfBooking } from "@/content/LandingPanel/Home/turfs";
import type { PublicTurf } from "@/content/LandingPanel/landing.types";
import { formatShortDay, getAreas } from "@/lib/sports";
import { formatHour, formatMoney } from "@/lib/turfPanel";
import styles from "./TurfGate.module.css";

/** How long the gate takes to swing shut before the next ground is behind it. */
const SHUT_MS = 620;

/** Every turf is a key on the rack. Take one and the gate opens onto that ground. */
export default function TurfGate({ turfs }: { turfs: PublicTurf[] }) {
  const [area, setArea] = useState("");
  const [pickedId, setPickedId] = useState(turfs[0].id);
  const [shownId, setShownId] = useState(turfs[0].id);
  const [isOpen, setIsOpen] = useState(false);
  const sceneRef = useRef<HTMLDivElement>(null);
  const timerRef = useRef(0);

  const keys = area ? turfs.filter((turf) => turf.area === area) : turfs;
  const shown = turfs.find((turf) => turf.id === shownId) ?? turfs[0];
  // The next photo loads while the gate is still swinging shut
  const photos = turfs.filter((turf) => turf.id === shownId || turf.id === pickedId);

  useEffect(() => {
    const scene = sceneRef.current;
    if (!scene) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setIsOpen(true);
        observer.disconnect();
      },
      { threshold: 0.45 },
    );
    observer.observe(scene);
    return () => {
      observer.disconnect();
      window.clearTimeout(timerRef.current);
    };
  }, []);

  const pick = (id: string) => {
    if (id === pickedId) return;
    window.clearTimeout(timerRef.current);
    setPickedId(id);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setShownId(id);
      return;
    }
    setIsOpen(false);
    timerRef.current = window.setTimeout(() => {
      setShownId(id);
      setIsOpen(true);
    }, SHUT_MS);
  };

  const pickArea = (next: string) => {
    setArea(next);
    const [first] = turfs.filter((turf) => !next || turf.area === next);
    const isStillThere = !next || turfs.some((turf) => turf.id === pickedId && turf.area === next);
    if (first && !isStillThere) pick(first.id);
  };

  return (
    <>
      <div role="group" aria-label={turfBooking.areaLabel} className="mx-auto mt-10 flex max-w-6xl flex-wrap gap-x-6 gap-y-1 px-5 sm:px-6 lg:px-8">
        {["", ...getAreas(turfs)].map((item) => (
          <button
            key={item}
            type="button"
            aria-pressed={area === item}
            onClick={() => pickArea(item)}
            className={`border-b-2 py-2 text-base font-semibold transition-colors ${
              area === item ? "border-[#16a34a] text-[#0f1a14]" : "border-transparent text-[#4b6355] hover:text-[#0f1a14]"
            }`}
          >
            {item || listingLabels.allAreas}
          </button>
        ))}
      </div>

      <div ref={sceneRef} className={styles.scene} data-open={isOpen}>
        <div aria-hidden="true" className={styles.ground}>
          {photos.map((turf) => (
            <Image key={turf.id} src={turf.photo} alt="" fill sizes="100vw" className={styles.photo} data-shown={turf.id === shownId} />
          ))}
        </div>

        <div aria-hidden="true" className={styles.fence}>
          <span className={styles.side} />
          <div className={styles.gate}>
            <span className={styles.leaf} />
            <span className={styles.leaf} />
          </div>
          <span className={styles.side} />
        </div>
        <div aria-hidden="true" className={styles.shade} />

        <div className={styles.rack}>
          <ul aria-label={turfBooking.keysLabel} className={styles.keys}>
            {keys.map((turf, idx) => {
              const isPicked = turf.id === pickedId;
              return (
                <li key={turf.id} className={styles.slot} style={{ "--order": idx } as React.CSSProperties}>
                  <button type="button" aria-pressed={isPicked} onClick={() => pick(turf.id)} className={styles.key}>
                    <Image src={ASSETS.GEAR.KEY_GREEN} alt="" fill sizes="200px" className={styles.metal} data-shown={!isPicked} />
                    <Image src={ASSETS.GEAR.KEY_LIME} alt="" fill sizes="200px" className={styles.metal} data-shown={isPicked} />
                    <span className={styles.tag}>
                      <span className={styles.name}>{turf.name}</span>
                      <span className={styles.price}>
                        {formatMoney(turf.hourlyRate)} {listingLabels.perHour}
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>

        <TurfInfo turf={shown} />
      </div>
    </>
  );
}

function TurfInfo({ turf }: { turf: PublicTurf }) {
  const nextSlot = turf.openSlots?.[0];

  return (
    <article key={turf.id} aria-live="polite" className={styles.info}>
      <div className="min-w-0">
        <p className="flex flex-wrap gap-x-5 gap-y-1 text-base font-semibold">
          <span>{turf.sports.join(", ")}</span>
          {turf.rating !== undefined && (
            <span>
              <span aria-hidden="true">★</span> {turf.rating.toFixed(1)} <span className="font-normal">({turf.reviewCount})</span>
            </span>
          )}
        </p>
        <h3 className={styles.title}>{turf.name}</h3>
        <p className="mt-4 text-base text-[#e4ebe6]">
          {turf.area}, {turf.city}
          {nextSlot && (
            <span className="block font-medium text-[#bef264]">
              {listingLabels.nextSlot} {formatShortDay(nextSlot.date)}, {formatHour(nextSlot.hour)}
            </span>
          )}
        </p>
      </div>
      <div className="flex shrink-0 flex-wrap items-center gap-x-5 gap-y-3">
        <p className="text-2xl font-bold sm:text-3xl">
          {formatMoney(turf.hourlyRate)} <span className="text-base font-normal text-[#e4ebe6]">{listingLabels.perHour}</span>
        </p>
        <Link
          href={ROUTES.turfDetails(turf.id)}
          className="rounded-full bg-[#a3e635] px-6 py-3.5 text-base font-semibold text-[#0b1f14] outline-none transition-colors hover:bg-white focus-visible:ring-4 focus-visible:ring-white"
        >
          {listingLabels.viewDetails}
          <span className="sr-only">: {turf.name}</span>
        </Link>
      </div>
    </article>
  );
}

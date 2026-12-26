"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { ASSETS } from "@/constants/assets";
import type { TrophyStage } from "./trophyStage";
import styles from "./Tournaments.module.css";

interface TrophyProps {
  /** Engraved around the cup. */
  title: string;
  /** Engraved on the silver band of the base. */
  plate: string;
}

/** The cup teams play for. It turns as you scroll past, and you can spin it by hand. */
export default function Trophy({ title, plate }: TrophyProps) {
  const holderRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const holder = holderRef.current;
    if (!holder) return;
    const isStill = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let stage: TrophyStage | null = null;
    let isGone = false;
    let isLoading = false;
    let isNear = false;
    let frame = 0;
    let angle = 0;
    let spin = 0;
    let grabbedAt: number | null = null;

    const target = () => {
      if (isStill) return spin;
      const box = holder.getBoundingClientRect();
      const middle = (box.top + box.height / 2) / window.innerHeight - 0.5;
      return spin - middle * 1.7;
    };
    const step = () => {
      frame = 0;
      if (!stage) return;
      const gap = target() - angle;
      angle += isStill ? gap : gap * 0.11;
      stage.turn(angle);
      if (Math.abs(gap) > 0.002 && isNear) frame = requestAnimationFrame(step);
    };
    const wake = () => {
      if (!frame && stage && isNear) frame = requestAnimationFrame(step);
    };

    const observer = new IntersectionObserver(
      async ([entry]) => {
        isNear = entry.isIntersecting;
        wake();
        if (!isNear || isLoading) return;
        isLoading = true;
        try {
          const [{ createTrophyStage }] = await Promise.all([import("./trophyStage"), document.fonts.ready]);
          if (isGone) return;
          stage = createTrophyStage(holder, title, plate);
          if (!stage) return;
          holder.dataset.live = "true";
          wake();
        } catch {
          // The still picture of the cup stays in place
        }
      },
      { rootMargin: "500px 0px" },
    );
    observer.observe(holder);

    const handleDown = (e: PointerEvent) => {
      grabbedAt = e.clientX;
      holder.setPointerCapture(e.pointerId);
    };
    const handleMove = (e: PointerEvent) => {
      if (grabbedAt === null) return;
      spin += (e.clientX - grabbedAt) * 0.011;
      grabbedAt = e.clientX;
      wake();
    };
    const handleUp = () => {
      grabbedAt = null;
    };

    holder.addEventListener("pointerdown", handleDown);
    holder.addEventListener("pointermove", handleMove);
    holder.addEventListener("pointerup", handleUp);
    holder.addEventListener("pointercancel", handleUp);
    if (!isStill) window.addEventListener("scroll", wake, { passive: true });
    return () => {
      isGone = true;
      cancelAnimationFrame(frame);
      observer.disconnect();
      holder.removeEventListener("pointerdown", handleDown);
      holder.removeEventListener("pointermove", handleMove);
      holder.removeEventListener("pointerup", handleUp);
      holder.removeEventListener("pointercancel", handleUp);
      window.removeEventListener("scroll", wake);
      stage?.dispose();
      delete holder.dataset.live;
    };
  }, [title, plate]);

  return (
    <div ref={holderRef} aria-hidden="true" className={styles.trophy}>
      <Image src={ASSETS.GEAR.TROPHY} alt="" fill sizes="(max-width: 1024px) 340px, 560px" className={styles.still} />
    </div>
  );
}

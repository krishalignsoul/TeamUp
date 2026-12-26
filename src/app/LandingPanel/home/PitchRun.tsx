"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import RollingBall from "@/components/RollingBall/RollingBall";
import type { BallHandle } from "@/components/RollingBall/ballShader";
import { ASSETS } from "@/constants/assets";
import styles from "./Introduction.module.css";

// Drawn in the same units as the box each one fills, so the ball can follow it point by point.
// The cones stand on the inside of each bend, in the same units.
const RUNS = [
  {
    id: "wide",
    width: 1088,
    height: 510,
    path: "M-260 130C-120 60 0 40 108 92S300 470 420 440 560 90 690 110 830 480 960 430 1160 250 1400 300",
    cones: [
      { x: 418, y: 352 },
      { x: 694, y: 196 },
      { x: 902, y: 372 },
    ],
  },
  { id: "tall", width: 56, height: 760, path: "M28 -30C28 20 4 60 12 110S52 200 44 270 4 380 12 450 50 560 40 640 28 720 28 790", cones: [] },
] as const;

/** A dribbling drill: the football rolls along the painted line, round the cones, as the page scrolls. */
export default function PitchRun({ children }: { children: React.ReactNode }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const ballRef = useRef<BallHandle>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const isStill = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const runs = RUNS.map((run) => {
      const box = root.querySelector<HTMLElement>(`[data-run="${run.id}"]`);
      const line = box?.querySelector<SVGPathElement>("[data-line]");
      return { ...run, box, line, length: line?.getTotalLength() ?? 0 };
    });
    let frame = 0;

    const roll = () => {
      frame = 0;
      const { top, height } = root.getBoundingClientRect();
      const progress = isStill ? 0.36 : Math.min(Math.max((window.innerHeight * 0.72 - top) / height, 0), 1);
      runs.forEach(({ box, line, length, width, height: runHeight }) => {
        if (!line || !box?.clientWidth) return;
        const point = line.getPointAtLength(length * progress);
        if (!isStill) {
          line.style.strokeDasharray = String(length);
          line.style.strokeDashoffset = String(length * (1 - progress));
        }
        ballRef.current?.moveTo((point.x / width) * box.clientWidth, (point.y / runHeight) * box.clientHeight);
      });
    };
    const requestRoll = () => {
      frame ||= requestAnimationFrame(roll);
    };

    requestRoll();
    window.addEventListener("scroll", requestRoll, { passive: true });
    window.addEventListener("resize", requestRoll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", requestRoll);
      window.removeEventListener("resize", requestRoll);
    };
  }, []);

  return (
    <div ref={rootRef} className={styles.run}>
      {RUNS.map((run) => (
        <div key={run.id} data-run={run.id} aria-hidden="true" className={styles[run.id]}>
          <svg viewBox={`0 0 ${run.width} ${run.height}`} preserveAspectRatio="none" className="absolute inset-0 size-full overflow-visible" fill="none">
            <path d={run.path} stroke="#fff" strokeOpacity=".28" strokeWidth={run.id === "wide" ? 7 : 5} strokeDasharray="3 13" strokeLinecap="round" />
            <path data-line d={run.path} stroke="#fff" strokeOpacity=".94" strokeWidth={run.id === "wide" ? 9 : 6} strokeLinecap="round" />
          </svg>
          {run.cones.map((cone) => (
            <Image
              key={cone.x}
              src={ASSETS.GEAR.CONE_ORANGE}
              alt=""
              width={92}
              height={92}
              className={styles.cone}
              style={{ left: `${(cone.x / run.width) * 100}%`, top: `${(cone.y / run.height) * 100}%` }}
            />
          ))}
        </div>
      ))}
      <RollingBall ref={ballRef} kind="football" className={styles.ball} />
      {children}
    </div>
  );
}

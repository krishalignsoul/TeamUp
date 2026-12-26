"use client";

import Image from "next/image";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { ASSETS } from "@/constants/assets";
import type { GroundStage, StagePlace, StageShot } from "./liveGround";
import styles from "./GroundStage.module.css";

export type { StagePlace, StageShot, StageView } from "./liveGround";
type StageSize = "tall" | "short";

const STILLS = {
  football: ASSETS.GROUNDS.FOOTBALL,
  cricket: ASSETS.GROUNDS.CRICKET,
  badminton: ASSETS.GROUNDS.BADMINTON,
  basketball: ASSETS.GROUNDS.BASKETBALL,
  volleyball: ASSETS.GROUNDS.VOLLEYBALL,
  other: ASSETS.GROUNDS.OTHER,
};

interface Scene {
  shot: StageShot;
  size: StageSize;
}

interface StageControls {
  show: (scene: Scene) => void;
  setPick: (onPick?: (placeId: string) => void) => void;
}

const StageContext = createContext<StageControls | null>(null);

/**
 * Keeps one live 3D ground at the top of every page inside it. Pages ask for a view with <StageHeader>,
 * and the camera flies there, so the ground is only ever loaded once.
 */
export function StageProvider({ children }: { children: React.ReactNode }) {
  const holderRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<GroundStage | null>(null);
  const shotRef = useRef<StageShot | null>(null);
  const pickRef = useRef<((placeId: string) => void) | undefined>(undefined);
  const [scene, setScene] = useState<Scene | null>(null);
  const [isLive, setIsLive] = useState(false);
  const [tip, setTip] = useState<{ place: StagePlace; x: number; y: number } | null>(null);

  const show = useCallback((next: Scene) => {
    shotRef.current = next.shot;
    setScene(next);
    setTip(null);
    stageRef.current?.show(next.shot);
  }, []);
  const setPick = useCallback((onPick?: (placeId: string) => void) => {
    pickRef.current = onPick;
  }, []);
  const controls = useMemo(() => ({ show, setPick }), [show, setPick]);

  useEffect(() => {
    const holder = holderRef.current;
    if (!holder) return;
    let isGone = false;
    const isStill = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    Promise.all([import("./liveGround"), document.fonts.ready])
      .then(([{ createGroundStage }]) => {
        if (isGone) return;
        stageRef.current = createGroundStage(holder, isStill, {
          onReady: () => setIsLive(true),
          onPick: (placeId) => pickRef.current?.(placeId),
          onPoint: (place, x, y) => setTip(place ? { place, x, y } : null),
        });
        if (shotRef.current) stageRef.current?.show(shotRef.current);
      })
      .catch(() => {
        // The still picture of the ground stays in place
      });
    return () => {
      isGone = true;
      stageRef.current?.dispose();
      stageRef.current = null;
      setIsLive(false);
    };
  }, []);

  const still = STILLS[scene?.shot.sport ?? "football"];

  return (
    <StageContext.Provider value={controls}>
      <div className={styles.root}>
        <div aria-hidden="true" className={styles.stage} data-size={scene?.size ?? "short"} data-live={isLive || undefined}>
          <Image src={still.src} alt="" width={still.width} height={still.height} loading="eager" sizes="(max-width: 900px) 100vw, 60vw" className={styles.still} />
          <div ref={holderRef} className={styles.canvas} />
          <div className={styles.shade} />
          {tip && (
            <span className={styles.tip} style={{ left: tip.x, top: tip.y }}>
              {tip.place.name}
            </span>
          )}
        </div>
        {children}
      </div>
    </StageContext.Provider>
  );
}

interface StageHeaderProps {
  shot: StageShot;
  size?: StageSize;
  title: string;
  description?: React.ReactNode;
  /** Small line above the title, such as a link back. */
  above?: React.ReactNode;
  /** Buttons under the title. */
  children?: React.ReactNode;
  /** Controls along the bottom edge of the stage. */
  foot?: React.ReactNode;
  onPick?: (placeId: string) => void;
}

/** The first thing on a page: its title, laid over the live ground. */
export function StageHeader({ shot, size = "short", title, description, above, children, foot, onPick }: StageHeaderProps) {
  const stage = useContext(StageContext);
  const key = JSON.stringify(shot);

  useEffect(() => {
    stage?.setPick(onPick);
  }, [stage, onPick]);

  useEffect(() => {
    stage?.show({ shot: JSON.parse(key) as StageShot, size });
  }, [stage, key, size]);

  return (
    <header className={styles.header} data-size={size}>
      <div className={styles.copy}>
        {above && <div className={styles.above}>{above}</div>}
        <h1 className={styles.title}>{title}</h1>
        {description && <div className={styles.description}>{description}</div>}
        {children && <div className={styles.actions}>{children}</div>}
      </div>
      {foot && <div className={styles.foot}>{foot}</div>}
    </header>
  );
}

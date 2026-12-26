"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { ASSETS } from "@/constants/assets";
import type { AuthStage, Ground } from "./authStage";
import styles from "./AuthScene.module.css";

interface AuthSceneProps {
  /** Grass puts the form inside a football goal, court puts it on a basketball backboard. */
  ground: Ground;
  headline: string;
  /** True once the form has been accepted. */
  isDone: boolean;
  children: React.ReactNode;
}

/** The form is part of a live 3D ground: every key touches the ball, and sending the form takes the shot. */
export default function AuthScene({ ground, headline, isDone, children }: AuthSceneProps) {
  const sceneRef = useRef<HTMLElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const backRef = useRef<HTMLDivElement>(null);
  const frontRef = useRef<HTMLDivElement>(null);
  const isDoneRef = useRef(isDone);

  useEffect(() => {
    isDoneRef.current = isDone;
  }, [isDone]);

  useEffect(() => {
    const scene = sceneRef.current;
    const panel = panelRef.current;
    const back = backRef.current;
    const front = frontRef.current;
    if (!scene || !panel || !back || !front) return;

    let stage: AuthStage | null = null;
    let isGone = false;
    let shotTimer = 0;
    let layoutFrame = 0;
    const isStill = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const observer = new ResizeObserver(() => {
      cancelAnimationFrame(layoutFrame);
      layoutFrame = requestAnimationFrame(() => stage?.layout());
    });

    import("./authStage")
      .then(({ createAuthStage }) => createAuthStage(ground, scene, panel, back, front, isStill))
      .then((made) => {
        if (isGone) {
          made?.dispose();
          return;
        }
        stage = made;
        if (!made) return;
        scene.dataset.live = "true";
        observer.observe(scene);
        observer.observe(panel);
      })
      // Without 3D the form still stands on its backdrop
      .catch(() => undefined);

    const handleInput = () => stage?.touch();
    // The form answers first, then the shot shows how it went
    const handleSubmit = () => {
      window.clearTimeout(shotTimer);
      shotTimer = window.setTimeout(() => {
        stage?.shoot(isDoneRef.current);
        panel.dataset.shot = isDoneRef.current ? "in" : "out";
      }, 60);
    };
    const handleShotEnd = (e: AnimationEvent) => {
      if (e.target === panel) delete panel.dataset.shot;
    };

    panel.addEventListener("input", handleInput);
    panel.addEventListener("submit", handleSubmit);
    panel.addEventListener("animationend", handleShotEnd);
    return () => {
      isGone = true;
      window.clearTimeout(shotTimer);
      cancelAnimationFrame(layoutFrame);
      observer.disconnect();
      panel.removeEventListener("input", handleInput);
      panel.removeEventListener("submit", handleSubmit);
      panel.removeEventListener("animationend", handleShotEnd);
      stage?.dispose();
      delete scene.dataset.live;
    };
  }, [ground]);

  return (
    <section ref={sceneRef} className={styles.scene} data-ground={ground}>
      <div aria-hidden="true" className={styles.backdrop}>
        <Image src={ground === "grass" ? ASSETS.GROUNDS.STANDS_FOOTBALL : ASSETS.GROUNDS.STANDS_BASKETBALL} alt="" fill preload sizes="(max-width: 1024px) 260vw, 130vw" className="object-cover" />
      </div>
      <div ref={backRef} aria-hidden="true" className={styles.layer} />
      <p className={styles.headline}>{headline}</p>
      <div ref={panelRef} className={styles.panel}>
        <div className={styles.face}>{children}</div>
      </div>
      <div ref={frontRef} aria-hidden="true" className={`${styles.layer} ${styles.front}`} />
    </section>
  );
}

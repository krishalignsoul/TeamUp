"use client";

import { useEffect, useRef } from "react";
import styles from "./Header.module.css";

interface NavBallProps {
  /** The link being pointed at, if any. */
  aimRef: React.RefObject<HTMLElement | null>;
  /** Hands back a function to call whenever that link changes. */
  onReady: (wake: () => void) => void;
  pathname: string;
}

/** Pictures in one repeat of the rolling ball, and how far it turns between them. */
const FRAMES = 18;
const FRAME_TURN = (4 * Math.PI) / 180;
const FRAME_SIZE = 46;
const RADIUS = 13.5;
/** The last part of the page, where the ball leaves the touchline and curls into the goal. */
const GOAL_FROM = 0.97;

/**
 * Rolls along the touchline of the navbar. It goes to the link you point at, rests under the page
 * you are on, and otherwise follows how far down the page you are, scoring at the very end.
 */
export default function NavBall({ aimRef, onReady, pathname }: NavBallProps) {
  const ballRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const ball = ballRef.current;
    const nav = ball?.closest("nav");
    if (!ball || !nav) return;
    const isStill = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frame = 0;
    let x = -1;
    let speed = 0;
    let turned = 0;
    let curl = 0;
    let last = 0;

    const findTarget = () => {
      const box = nav.getBoundingClientRect();
      const link = aimRef.current ?? nav.querySelector<HTMLElement>("a[aria-current='page']:not([data-brand])");
      if (link?.offsetParent) {
        const spot = link.getBoundingClientRect();
        return { to: spot.left - box.left + spot.width / 2, curlTo: 0, width: box.width, height: box.height };
      }
      const room = document.documentElement.scrollHeight - window.innerHeight;
      const progress = room > 4 ? Math.min(Math.max(window.scrollY / room, 0), 1) : 0;
      const along = Math.min(progress / GOAL_FROM, 1);
      // It waits just outside the box around the logo
      const start = (nav.querySelector<HTMLElement>("[data-brand]")?.offsetWidth ?? 0) + 24;
      return {
        to: start + along * (box.width - 20 - start),
        curlTo: Math.max((progress - GOAL_FROM) / (1 - GOAL_FROM), 0),
        width: box.width,
        height: box.height,
      };
    };

    const step = (now: number) => {
      frame = 0;
      const { to, curlTo, height } = findTarget();
      const time = Math.min((now - last) / 1000, 0.032);
      last = now;
      const before = x;
      if (x < 0 || isStill) {
        x = to;
        curl = curlTo;
        speed = 0;
      } else {
        speed += ((to - x) * 120 - speed * 17) * time;
        x += speed * time;
        curl += (curlTo - curl) * Math.min(time * 12, 1);
      }
      if (before >= 0) turned += (x - before) / RADIUS;

      const across = x + curl * 26;
      const down = height - 2 - curl * (height / 2 - 2);
      const picture = ((Math.floor(turned / FRAME_TURN) % FRAMES) + FRAMES) % FRAMES;
      ball.style.transform = `translate(${across - FRAME_SIZE / 2}px, ${down - FRAME_SIZE / 2}px)`;
      ball.style.backgroundPositionX = `${-picture * FRAME_SIZE}px`;
      ball.dataset.placed = "true";
      nav.dataset.goal = String(curl > 0.85);

      const isMoving = Math.abs(to - x) > 0.3 || Math.abs(speed) > 3 || Math.abs(curlTo - curl) > 0.01;
      if (isMoving) frame = requestAnimationFrame(step);
    };
    const wake = () => {
      if (frame) return;
      last = performance.now();
      frame = requestAnimationFrame(step);
    };

    onReady(wake);
    wake();
    const observer = new ResizeObserver(wake);
    observer.observe(nav);
    observer.observe(document.body);
    window.addEventListener("scroll", wake, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("scroll", wake);
    };
  }, [aimRef, onReady, pathname]);

  return <span ref={ballRef} aria-hidden="true" className={styles.ball} />;
}

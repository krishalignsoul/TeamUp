"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import type { BallHandle } from "@/components/RollingBall/ballShader";
import RollingBall from "@/components/RollingBall/RollingBall";

/** Rolls down the touchline of the menu to the page you are on, or to the link you point at. */
export default function SideBall() {
  const ballRef = useRef<BallHandle>(null);
  const markRef = useRef<HTMLSpanElement>(null);
  const pathname = usePathname();

  useEffect(() => {
    const list = markRef.current?.parentElement;
    if (!list) return;
    const isStill = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let aimed: HTMLElement | null = null;
    let frame = 0;
    let last = 0;
    let y = Number(list.dataset.ball ?? -1);
    let speed = 0;

    const step = (now: number) => {
      frame = 0;
      const link = aimed ?? list.querySelector<HTMLElement>("a[aria-current='page']");
      if (!link || !list.clientWidth) return;
      const to = link.getBoundingClientRect().top - list.getBoundingClientRect().top + link.offsetHeight / 2;
      const time = Math.min((now - last) / 1000, 0.032);
      last = now;
      if (y < 0 || isStill) y = to;
      else {
        speed += ((to - y) * 110 - speed * 16) * time;
        y += speed * time;
      }
      list.dataset.ball = String(y);
      ballRef.current?.moveTo(list.clientWidth - 21, y);
      if (Math.abs(to - y) > 0.2 || Math.abs(speed) > 2) frame = requestAnimationFrame(step);
    };
    const wake = () => {
      if (frame) return;
      last = performance.now();
      frame = requestAnimationFrame(step);
    };
    const handleAim = (e: Event) => {
      aimed = (e.target as HTMLElement).closest("a");
      wake();
    };
    const handleLeave = () => {
      aimed = null;
      wake();
    };

    wake();
    const observer = new ResizeObserver(wake);
    observer.observe(list);
    list.addEventListener("pointerover", handleAim);
    list.addEventListener("focusin", handleAim);
    list.addEventListener("pointerleave", handleLeave);
    list.addEventListener("focusout", handleLeave);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      list.removeEventListener("pointerover", handleAim);
      list.removeEventListener("focusin", handleAim);
      list.removeEventListener("pointerleave", handleLeave);
      list.removeEventListener("focusout", handleLeave);
    };
  }, [pathname]);

  return (
    <span ref={markRef} aria-hidden="true">
      <RollingBall ref={ballRef} kind="football" className="w-[62px]" />
    </span>
  );
}

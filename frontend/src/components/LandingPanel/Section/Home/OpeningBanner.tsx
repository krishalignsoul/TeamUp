"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ASSETS, LANDING_ROUTES } from "@/constants/LandingPanel";

export default function OpeningBanner() {
  const [pointer, setPointer] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isHovered, setIsHovered] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(mq.matches);
    const frameId = requestAnimationFrame(update);
    mq.addEventListener("change", update);
    return () => {
      cancelAnimationFrame(frameId);
      mq.removeEventListener("change", update);
    };
  }, []);

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    if (reducedMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;
    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
    setIsHovered(true);
    setPointer({ x: nx, y: ny });
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    setPointer({ x: 0, y: 0 });
  };

  const active = isHovered && !reducedMotion;
  const px = active ? pointer.x : 0;
  const py = active ? pointer.y : 0;

  return (
    <section
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative -mt-16 flex min-h-screen w-full items-center justify-center overflow-hidden bg-[#07140d] px-5 pb-16 pt-28 text-center"
    >
      <Image
        src={ASSETS.HERO.FALLBACK}
        alt="Floodlit multi-sport turf complex at dusk"
        fill
        priority
        sizes="100vw"
        style={{
          transform: active
            ? `translate3d(${-px * 36}px, ${-py * 20}px, 0) scale(1.1)`
            : "translate3d(0, 0, 0) scale(1.04)",
          transition: active
            ? "transform 90ms linear"
            : "transform 550ms cubic-bezier(0.22, 1, 0.36, 1)",
        }}
        className="object-cover"
      />

      {/* Cursor-Following Ambient Spotlight */}
      <div
        aria-hidden="true"
        style={{
          opacity: active ? 1 : 0,
          background: `radial-gradient(circle 420px at ${((px + 1) * 50).toFixed(1)}% ${((py + 1) * 50).toFixed(1)}%, rgba(163, 230, 53, 0.12), transparent 70%)`,
        }}
        className="pointer-events-none absolute inset-0 transition-opacity duration-300"
      />

      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-b from-[#07140d]/70 via-[#07140d]/45 to-[#07140d]/80"
      />

      <div
        style={{
          transform: active
            ? `translate3d(${px * 10}px, ${py * 6}px, 0)`
            : "translate3d(0, 0, 0)",
          transition: active
            ? "transform 110ms linear"
            : "transform 550ms cubic-bezier(0.22, 1, 0.36, 1)",
        }}
        className="relative z-10 mx-auto flex max-w-3xl flex-col items-center"
      >
        <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#d9f99d] backdrop-blur-md">
          <span className="size-1.5 rounded-full bg-[#a3e635]" aria-hidden="true" />
          Sports Partner Finder &amp; Turf Booking
        </span>

        <h1 className="mt-6 text-4xl font-bold tracking-tight text-white sm:text-6xl lg:text-7xl">
          Your Game Is{" "}
          <span className="font-editorial italic font-normal text-[#d9f99d]">
            Waiting.
          </span>
        </h1>

        <p className="mt-5 max-w-xl text-base leading-relaxed text-[#e3eee7] sm:text-lg">
          Find your teammates, join open matches, and book your favourite turf.
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
          <Link
            href={LANDING_ROUTES.TURF_BOOKING}
            className="liquid-gloss-btn rounded-full bg-[#d9f99d] px-7 py-3.5 text-sm font-semibold text-[#07140d] transition-transform hover:-translate-y-0.5 hover:bg-[#bef264]"
          >
            Browse Turfs
          </Link>
          <Link
            href={LANDING_ROUTES.RECENT_MATCHES}
            className="rounded-full border border-white/30 bg-white/10 px-7 py-3.5 text-sm font-semibold text-white backdrop-blur-md transition-all hover:-translate-y-0.5 hover:border-[#a3e635]"
          >
            Explore Matches
          </Link>
        </div>
      </div>

      <a
        href="#introduction"
        aria-label="Scroll to platform overview"
        className="absolute bottom-7 left-1/2 z-10 flex -translate-x-1/2 flex-col items-center gap-1.5 text-[10px] font-medium uppercase tracking-[0.2em] text-white/75 transition-colors hover:text-[#d9f99d]"
      >
        <span>Scroll down</span>
        <span className="h-4 w-px bg-gradient-to-b from-[#a3e635] to-transparent" />
      </a>
    </section>
  );
}

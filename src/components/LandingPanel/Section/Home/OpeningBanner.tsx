"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import GlassShatterOverlay from "@/components/LandingPanel/Section/Home/GlassShatterOverlay";
import HeroSceneCanvas from "@/components/LandingPanel/Section/Home/HeroSceneCanvas";
import { LANDING_ROUTES } from "@/constants";

gsap.registerPlugin(ScrollTrigger);

function formatTimecode(progress: number): string {
  const totalFrames = Math.round(Math.max(0, Math.min(1, progress)) * 114);
  const seconds = Math.floor(totalFrames / 30);
  const frames = totalFrames % 30;
  return `00:00:${String(seconds).padStart(2, "0")}:${String(frames).padStart(2, "0")}`;
}

function getCameraLabel(progress: number): string {
  if (progress < 0.22) return "CAM A · TURF 1 · 4K · 120";
  if (progress < 0.43) return "CAM B · TURF 1 · 4K · 120";
  if (progress < 0.63) return "CAM C · GOALMOUTH · 4K · 120";
  if (progress < 0.91) return "CAM D · HOME PLATE · 4K · 120";
  return "CAM D · IMPACT · 4K · 120";
}

export default function OpeningBanner() {
  const trackRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLElement>(null);
  const progressRef = useRef<number>(0);
  const pointerRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  // Story act overlays
  const act1WrapRef = useRef<HTMLDivElement>(null);
  const topTitleRef = useRef<HTMLDivElement>(null);
  const bottomTitleRef = useRef<HTMLDivElement>(null);
  const scrollCueRef = useRef<HTMLButtonElement>(null);
  const act2Ref = useRef<HTMLDivElement>(null);
  const act3Ref = useRef<HTMLDivElement>(null);
  const act4Ref = useRef<HTMLDivElement>(null);
  const act5Ref = useRef<HTMLDivElement>(null);

  // Impact & HUD refs (updated directly via GSAP for 60fps scrub without React re-renders)
  const flashRef = useRef<HTMLDivElement>(null);
  const crackRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const timecodeRef = useRef<HTMLSpanElement>(null);
  const camLabelRef = useRef<HTMLSpanElement>(null);

  const [reducedMotion, setReducedMotion] = useState(false);
  const [webglFailed, setWebglFailed] = useState(false);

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

  useEffect(() => {
    if (reducedMotion) return;
    const track = trackRef.current;
    const stage = stageRef.current;
    if (!track || !stage) return;

    gsap.ticker.lagSmoothing(500, 33);

    const ctx = gsap.context(() => {
      // Smooth GSAP entrance on initial hero load
      gsap.fromTo(
        topTitleRef.current,
        { y: -26, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.9, ease: "power3.out", force3D: true }
      );
      gsap.fromTo(
        bottomTitleRef.current,
        { y: 28, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.95,
          delay: 0.08,
          ease: "power3.out",
          force3D: true,
        }
      );
      gsap.fromTo(
        scrollCueRef.current,
        { y: 12, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.8, delay: 0.3, ease: "power2.out" }
      );

      // Master GSAP ScrollTrigger timeline
      const tl = gsap.timeline({
        defaults: { ease: "none", force3D: true },
        scrollTrigger: {
          trigger: track,
          start: "top top",
          end: "bottom bottom",
          scrub: 1.15,
          invalidateOnRefresh: true,
        },
      });

      // Sync 3D canvas, HUD, and pointer-events directly with the GSAP-scrubbed progress
      tl.eventCallback("onUpdate", () => {
        const p = tl.progress();
        progressRef.current = p;

        if (progressBarRef.current) {
          progressBarRef.current.style.transform = `scaleX(${p.toFixed(4)})`;
        }
        if (timecodeRef.current) {
          timecodeRef.current.textContent = formatTimecode(p);
        }
        if (camLabelRef.current) {
          camLabelRef.current.textContent = getCameraLabel(p);
        }
        if (act1WrapRef.current) {
          act1WrapRef.current.style.pointerEvents = p < 0.14 ? "auto" : "none";
        }
        if (act5Ref.current) {
          act5Ref.current.style.pointerEvents = p > 0.9 ? "auto" : "none";
        }
      });

      // Anchor 0..1 normalized timeline span
      tl.set({}, {}, 1);

      // Act 1: Split giant TEAM / UP title vertically out of view
      tl.to(
        topTitleRef.current,
        { y: "-46vh", opacity: 0, duration: 0.18, ease: "power2.inOut" },
        0.005
      );
      tl.to(
        bottomTitleRef.current,
        { y: "46vh", opacity: 0, duration: 0.18, ease: "power2.inOut" },
        0.005
      );
      tl.to(
        scrollCueRef.current,
        { opacity: 0, y: 12, duration: 0.09, ease: "power2.out" },
        0.005
      );

      // Act 2: "FIGHT FOR IT."
      tl.fromTo(
        act2Ref.current,
        { opacity: 0, y: 34 },
        { opacity: 1, y: 0, duration: 0.08, ease: "power3.out" },
        0.175
      );
      tl.to(
        act2Ref.current,
        { opacity: 0, y: -26, duration: 0.07, ease: "power2.in" },
        0.36
      );

      // Act 3: "NOBODY GIVES IT UP."
      tl.fromTo(
        act3Ref.current,
        { opacity: 0, y: 32 },
        { opacity: 1, y: 0, duration: 0.08, ease: "power3.out" },
        0.43
      );
      tl.to(
        act3Ref.current,
        { opacity: 0, y: -26, duration: 0.07, ease: "power2.in" },
        0.575
      );

      // Act 4: "FULL COUNT."
      tl.fromTo(
        act4Ref.current,
        { opacity: 0, y: 32 },
        { opacity: 1, y: 0, duration: 0.08, ease: "power3.out" },
        0.645
      );
      tl.to(
        act4Ref.current,
        { opacity: 0, y: -24, duration: 0.065, ease: "power2.in" },
        0.785
      );

      // Act 5: Ball rush impact -> Flash + Glass Shatter + Camera Shake -> CTA Reveal
      tl.fromTo(
        flashRef.current,
        { opacity: 0 },
        { opacity: 0.9, duration: 0.03, ease: "power3.in" },
        0.895
      );
      tl.to(flashRef.current, { opacity: 0, duration: 0.055, ease: "power2.out" }, 0.925);

      tl.fromTo(
        crackRef.current,
        { opacity: 0, scale: 0.72 },
        { opacity: 1, scale: 1.03, duration: 0.025, ease: "power4.out" },
        0.905
      );
      tl.to(
        crackRef.current,
        { opacity: 0.16, scale: 1.08, duration: 0.065, ease: "power2.out" },
        0.935
      );

      // Kinetic screen shake on ball impact
      tl.to(stage, { x: -10, y: 6, rotate: -0.7, duration: 0.008 }, 0.908);
      tl.to(stage, { x: 11, y: -8, rotate: 0.8, duration: 0.008 }, 0.916);
      tl.to(stage, { x: -7, y: 5, rotate: -0.4, duration: 0.008 }, 0.924);
      tl.to(stage, { x: 5, y: -3, rotate: 0.25, duration: 0.008 }, 0.932);
      tl.to(stage, { x: 0, y: 0, rotate: 0, duration: 0.012, ease: "power2.out" }, 0.94);

      // Final Post-Shatter CTA Reveal
      tl.fromTo(
        act5Ref.current,
        { opacity: 0, scale: 0.94, y: 24 },
        { opacity: 1, scale: 1, y: 0, duration: 0.06, ease: "power3.out" },
        0.93
      );
    }, track);

    return () => {
      ctx.revert();
    };
  }, [reducedMotion]);

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    if (reducedMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;
    pointerRef.current = {
      x: ((e.clientX - rect.left) / rect.width) * 2 - 1,
      y: ((e.clientY - rect.top) / rect.height) * 2 - 1,
    };
  };

  const handleMouseLeave = () => {
    pointerRef.current = { x: 0, y: 0 };
  };

  const handleScrollCueClick = () => {
    if (!trackRef.current) return;
    window.scrollTo({
      top: Math.round(window.innerHeight * 0.95),
      behavior: "smooth",
    });
  };

  if (reducedMotion) {
    return (
      <section className="relative -mt-16 flex min-h-screen w-full items-center justify-center overflow-hidden bg-[#04090d] px-5 pb-16 pt-28 text-center">
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(ellipse_at_25%_15%,rgba(56,189,248,0.22),transparent_50%),radial-gradient(ellipse_at_75%_15%,rgba(163,230,53,0.18),transparent_50%),linear-gradient(to_bottom,#04090d,#07140d)]"
        />
        <div className="relative z-10 mx-auto flex max-w-3xl flex-col items-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#d9f99d] backdrop-blur-md">
            <span className="size-1.5 rounded-full bg-[#a3e635]" aria-hidden="true" />
            Turf &bull; Matches &bull; Lights Till 1 AM
          </span>
          <h1 className="mt-6 text-5xl font-black uppercase tracking-[-0.04em] text-white sm:text-7xl">
            Team <span className="text-[#a3e635]">Up</span>
          </h1>
          <p className="mt-5 max-w-xl text-base leading-relaxed text-[#e3eee7] sm:text-lg">
            Find your teammates, join open matches, and book your favourite turf.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <Link
              href={LANDING_ROUTES.TURF_BOOKING}
              className="liquid-gloss-btn rounded-full bg-[#a3e635] px-7 py-3.5 text-sm font-bold text-[#07140d] transition-transform hover:-translate-y-0.5 hover:bg-[#bef264]"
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
      </section>
    );
  }

  return (
    <div ref={trackRef} className="relative -mt-16 h-[430vh] bg-[#04090d]">
      <section
        ref={stageRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        aria-label="TeamUp Interactive Hero"
        className="sticky top-0 flex h-screen w-full items-center justify-center overflow-hidden bg-[#04090d] will-change-transform"
      >
        {/* Pure Night Stadium Floodlight Gradient Sky (No flat turf photo) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0 bg-[radial-gradient(ellipse_at_22%_12%,rgba(56,189,248,0.24),transparent_48%),radial-gradient(ellipse_at_78%_14%,rgba(163,230,53,0.16),transparent_46%),radial-gradient(ellipse_at_50%_75%,rgba(22,163,74,0.16),transparent_55%),linear-gradient(to_bottom,#04080c_0%,#061116_58%,#040a07_100%)]"
        />

        {/* 3D WebGL Players, Cleats, Soccer Ball, Stadium Floodlights & Projectile Ball */}
        {!webglFailed && (
          <HeroSceneCanvas
            progressRef={progressRef}
            pointerRef={pointerRef}
            onWebGLError={() => setWebglFailed(true)}
          />
        )}

        {/* Glass Shatter & Impact Flash Overlays */}
        <GlassShatterOverlay crackRef={crackRef} flashRef={flashRef} />

        {/* ACT 1: Stacked Split-Title Opening ("TEAM" / "UP") */}
        <div
          ref={act1WrapRef}
          className="relative z-20 mx-auto flex w-full max-w-5xl flex-col items-center px-5 pt-14 text-center"
        >
          <div ref={topTitleRef} className="flex flex-col items-center will-change-transform">
            <span className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/15 bg-black/35 px-4 py-1.5 text-[10px] font-bold uppercase tracking-[0.26em] text-[#d9f99d] backdrop-blur-md sm:text-[11px]">
              <span className="size-1.5 rounded-full bg-[#a3e635]" aria-hidden="true" />
              Turf &bull; Matches &bull; Lights Till 1 AM
            </span>

            <h1 className="select-none text-[clamp(4.5rem,17vw,10.5rem)] font-black uppercase leading-[0.82] tracking-[-0.055em] text-white/95 drop-shadow-[0_10px_30px_rgba(0,0,0,0.65)]">
              TEAM
            </h1>
          </div>

          <div ref={bottomTitleRef} className="flex flex-col items-center will-change-transform">
            <span
              aria-hidden="true"
              className="select-none text-[clamp(4.5rem,17vw,10.5rem)] font-black uppercase leading-[0.84] tracking-[-0.055em] text-white/25 drop-shadow-[0_10px_30px_rgba(0,0,0,0.5)]"
              style={{
                WebkitTextStroke: "1.5px rgba(255, 255, 255, 0.55)",
              }}
            >
              UP
            </span>

            <p className="mt-4 max-w-lg text-sm font-medium leading-relaxed text-[#d9e7de] sm:text-base">
              Six turf formats. Open matches every night. Find your squad, book the lights, and play tonight.
            </p>

            <div className="mt-6 flex flex-wrap items-center justify-center gap-3.5">
              <Link
                href={LANDING_ROUTES.TURF_BOOKING}
                className="liquid-gloss-btn rounded-full bg-[#a3e635] px-6 py-3 text-xs font-extrabold uppercase tracking-wider text-[#07140d] transition-transform hover:-translate-y-0.5 hover:bg-[#bef264] sm:text-sm"
              >
                Browse Turfs
              </Link>
              <Link
                href={LANDING_ROUTES.RECENT_MATCHES}
                className="rounded-full border border-white/30 bg-black/35 px-6 py-3 text-xs font-bold uppercase tracking-wider text-white backdrop-blur-md transition-all hover:-translate-y-0.5 hover:border-[#a3e635] sm:text-sm"
              >
                Explore Matches
              </Link>
            </div>
          </div>
        </div>

        {/* ACT 2: "FIGHT FOR IT." */}
        <div
          ref={act2Ref}
          style={{ opacity: 0 }}
          className="pointer-events-none absolute inset-x-0 top-1/2 z-20 mx-auto max-w-6xl -translate-y-1/2 px-6 will-change-transform sm:px-10"
        >
          <div className="max-w-xl text-left">
            <span className="inline-block rounded-full border border-[#a3e635]/40 bg-[#07140d]/60 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.24em] text-[#a3e635] backdrop-blur-md">
              01 &middot; Floodlit Pitches
            </span>
            <h2 className="mt-3 text-4xl font-black uppercase leading-[0.9] tracking-[-0.04em] text-white drop-shadow-[0_8px_24px_rgba(0,0,0,0.85)] sm:text-6xl lg:text-7xl">
              FIGHT FOR IT.
            </h2>
            <p className="mt-3 text-sm font-medium text-[#d4e3da] sm:text-base">
              Six turf fields. Every one lit. Book the pitch and bring your squad.
            </p>
          </div>
        </div>

        {/* ACT 3: "NOBODY GIVES IT UP." */}
        <div
          ref={act3Ref}
          style={{ opacity: 0 }}
          className="pointer-events-none absolute inset-x-0 top-[24%] z-20 mx-auto max-w-6xl px-6 will-change-transform sm:px-10"
        >
          <div className="max-w-xl text-left">
            <span className="inline-block rounded-full border border-sky-300/40 bg-[#07140d]/60 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.24em] text-sky-300 backdrop-blur-md">
              02 &middot; Open Squads
            </span>
            <h2 className="mt-3 text-4xl font-black uppercase leading-[0.9] tracking-[-0.04em] text-white drop-shadow-[0_8px_24px_rgba(0,0,0,0.85)] sm:text-6xl lg:text-7xl">
              NOBODY GIVES
              <br />
              <span className="text-[#a3e635]">IT UP.</span>
            </h2>
            <p className="mt-3 text-sm font-medium text-[#d4e3da] sm:text-base">
              Leagues for first-timers through midnight veterans.
            </p>
          </div>
        </div>

        {/* ACT 4: "FULL COUNT." */}
        <div
          ref={act4Ref}
          style={{ opacity: 0 }}
          className="pointer-events-none absolute inset-x-0 top-1/2 z-20 mx-auto max-w-6xl -translate-y-1/2 px-6 will-change-transform sm:px-10"
        >
          <div className="max-w-xl text-left">
            <span className="inline-block rounded-full border border-amber-400/45 bg-[#120b07]/70 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.24em] text-amber-300 backdrop-blur-md">
              03 &middot; Floodlight Nights
            </span>
            <h2 className="mt-3 text-4xl font-black uppercase leading-[0.9] tracking-[-0.04em] text-white drop-shadow-[0_8px_24px_rgba(0,0,0,0.85)] sm:text-6xl lg:text-7xl">
              FULL COUNT.
            </h2>
            <p className="mt-3 text-sm font-medium text-[#f2e2d2] sm:text-base">
              Bottom of the ninth, lights blazing, every night of the week.
            </p>
          </div>
        </div>

        {/* ACT 5: Post-Shatter Reveal */}
        <div
          ref={act5Ref}
          style={{ opacity: 0, pointerEvents: "none" }}
          className="absolute inset-0 z-40 flex items-center justify-center px-5 pt-12 text-center will-change-transform"
        >
          <div className="mx-auto max-w-3xl">
            <div className="mb-4 flex flex-wrap items-center justify-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#a3e635]/40 bg-[#0b1f14]/85 px-3 py-1 font-mono text-[11px] font-semibold text-[#a3e635] backdrop-blur-md">
                <span className="size-1.5 animate-pulse rounded-full bg-[#a3e635]" />
                GREENFIELD &middot; 9:00 PM
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-black/55 px-3 py-1 font-mono text-[11px] font-semibold text-white backdrop-blur-md">
                PITCHSIDE &middot; 10:30 PM
              </span>
            </div>

            <h2 className="text-4xl font-black uppercase leading-[0.9] tracking-[-0.04em] text-white drop-shadow-[0_12px_32px_rgba(0,0,0,0.85)] sm:text-6xl lg:text-7xl">
              YOUR GAME IS{" "}
              <span className="text-[#a3e635]">WAITING.</span>
            </h2>

            <p className="mx-auto mt-4 max-w-xl text-sm font-medium text-[#dce9e0] sm:text-base">
              Lock your pitch, fill the final spots in your squad, and step under the lights tonight.
            </p>

            <div className="mt-7 flex flex-wrap items-center justify-center gap-3.5">
              <Link
                href={LANDING_ROUTES.TURF_BOOKING}
                className="liquid-gloss-btn rounded-full bg-[#a3e635] px-7 py-3.5 text-xs font-extrabold uppercase tracking-wider text-[#07140d] transition-transform hover:-translate-y-0.5 hover:bg-[#bef264] sm:text-sm"
              >
                Book a Turf
              </Link>
              <Link
                href={LANDING_ROUTES.RECENT_MATCHES}
                className="rounded-full border border-white/30 bg-[#0b1f14]/75 px-7 py-3.5 text-xs font-bold uppercase tracking-wider text-white backdrop-blur-md transition-all hover:-translate-y-0.5 hover:border-[#a3e635] sm:text-sm"
              >
                Join a Match
              </Link>
            </div>
          </div>
        </div>

        {/* Bottom Stadium Camera HUD */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-40 px-4 pb-3 sm:px-8 sm:pb-5">
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 font-mono text-[10px] tracking-[0.16em] text-white/80 sm:text-[11px]">
            <div className="flex items-center gap-2">
              <span className="size-2 animate-pulse rounded-full bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.9)]" />
              <span className="font-bold text-white">REC</span>
              <span ref={timecodeRef} className="text-white/75 tabular-nums">
                00:00:00:00
              </span>
            </div>

            <button
              ref={scrollCueRef}
              type="button"
              onClick={handleScrollCueClick}
              className="pointer-events-auto inline-flex cursor-pointer items-center gap-2 rounded-full border border-white/15 bg-black/40 px-3.5 py-1 text-[10px] font-semibold uppercase tracking-[0.22em] text-white/85 backdrop-blur-md transition-colors hover:border-[#a3e635] hover:text-[#a3e635]"
            >
              <span>Scroll to Play</span>
              <span aria-hidden="true">&darr;</span>
            </button>

            <div className="flex items-center gap-2">
              <span ref={camLabelRef} className="truncate text-right text-white/80">
                CAM A &middot; TURF 1 &middot; 4K &middot; 120
              </span>
              <span
                aria-hidden="true"
                className="hidden h-2.5 w-4 items-center rounded-[2px] border border-white/60 p-[1.5px] sm:inline-flex"
              >
                <span className="h-full w-full rounded-[1px] bg-[#a3e635]" />
              </span>
            </div>
          </div>

          {/* Bottom Edge Scroll Scrub Bar */}
          <div className="mx-auto mt-2.5 h-[2px] w-full max-w-6xl overflow-hidden rounded-full bg-white/15">
            <div
              ref={progressBarRef}
              style={{ transform: "scaleX(0)" }}
              className="h-full w-full origin-left bg-gradient-to-r from-[#a3e635] via-[#eab308] to-[#ef4444]"
            />
          </div>
        </div>
      </section>
    </div>
  );
}

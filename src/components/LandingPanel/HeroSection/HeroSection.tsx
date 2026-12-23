"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import CourtSpots from "./CourtSpots";
import RacketBallCanvas from "./RacketBallCanvas";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { ASSETS, LANDING_ROUTES } from "@/constants";

gsap.registerPlugin(ScrollTrigger);

function setLabel(element: HTMLElement, label: string) {
  if (element.textContent !== label) element.textContent = label;
}

function getChapterLabel(progress: number): string {
  if (progress < 0.2) return "01 THE FIRST SERVE";
  if (progress < 0.37) return "02 THE FIRST STROKE";
  if (progress < 0.8) return "03 ENTER THE COURT";
  if (progress < 0.94) return "04 THE CLUB GROUNDS";
  return "05 PLAY RESERVATIONS";
}

export default function HeroSection() {
  const landing = useRef({ seconds: 0 });
  const [showSpots, setShowSpots] = useState(false);
  const trackRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef<number>(0);
  const pointerRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  // Backdrop layers
  const courtDuskRef = useRef<HTMLDivElement>(null);
  const courtAerialRef = useRef<HTMLDivElement>(null);

  // Beat typography layers
  const wordmarkRef = useRef<HTMLDivElement>(null);
  const beat1FooterRef = useRef<HTMLDivElement>(null);
  const beat2Ref = useRef<HTMLDivElement>(null);
  const beat3Ref = useRef<HTMLDivElement>(null);
  const beat4Ref = useRef<HTMLDivElement>(null);

  // Bottom HUD refs (updated directly in GSAP onUpdate for zero scroll re-renders)
  const chapterLabelRef = useRef<HTMLSpanElement>(null);
  const chapterBarRef = useRef<HTMLDivElement>(null);
  const centerCueRef = useRef<HTMLButtonElement>(null);
  const skipBtnRef = useRef<HTMLButtonElement>(null);

  const [reducedMotion, setReducedMotion] = useState(false);
  const [webglAvailable, setWebglAvailable] = useState(true);
  const handleWebGLError = useCallback(() => setWebglAvailable(false), []);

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
    if (!track) return;

    const header = document
      .querySelector("nav[aria-label='Primary Navigation']")
      ?.closest("header");
    const observer = new IntersectionObserver(
      ([entry]) => {
        header?.classList.toggle("over-court", entry.isIntersecting);
      },
      { rootMargin: "-70px 0px 0px" }
    );
    observer.observe(track);

    const ctx = gsap.context(() => {
      ScrollTrigger.config({ ignoreMobileResize: true });

      // Smooth opening entrance
      gsap.fromTo(
        wordmarkRef.current!.children,
        { opacity: 0, y: 24, scale: 0.97 },
        { opacity: 1, y: 0, scale: 1, duration: 0.95, ease: "power3.out", force3D: true }
      );
      gsap.fromTo(
        beat1FooterRef.current!.children,
        { opacity: 0, y: 16 },
        { opacity: 1, y: 0, duration: 0.8, delay: 0.12, ease: "power3.out", force3D: true }
      );

      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: track,
          end: "bottom bottom",
          scrub: 0.58,
          invalidateOnRefresh: true,
          start: "top top",
        },
      });

      // Once the aerial shot appears, the bounce finishes even if scrolling stops.
      let spotsVisible = false;
      let aerial = false;
      const flight = gsap.to(landing.current, {
        seconds: 1.7,
        duration: 1.7,
        ease: "none",
        paused: true,
        onUpdate() {
          const landed = landing.current.seconds >= 1.54;
          if (landed !== spotsVisible) {
            spotsVisible = landed;
            setShowSpots(landed);
          }
        },
      });

      tl.eventCallback("onUpdate", () => {
        const p = tl.progress();
        progressRef.current = p;
        if (p >= 0.84 && !aerial) {
          aerial = true;
          flight.restart();
        } else if (p < 0.82 && aerial) {
          aerial = false;
          flight.pause(0, false);
        }

        if (chapterLabelRef.current) {
          setLabel(chapterLabelRef.current, getChapterLabel(p));
        }
        if (chapterBarRef.current) {
          chapterBarRef.current.style.transform = `scaleX(${Math.max(0.08, p).toFixed(4)})`;
        }
        if (centerCueRef.current) {
          setLabel(
            centerCueRef.current,
            p >= 0.86 ? "CHOOSE A COURT ↓" : "SCROLL TO EXPLORE ↓"
          );
        }
        if (skipBtnRef.current) {
          setLabel(
            skipBtnRef.current,
            p >= 0.88 ? "REPLAY INTRO ↑" : "SKIP INTRODUCTION"
          );
        }
        if (beat4Ref.current) {
          beat4Ref.current.style.pointerEvents = p >= 0.84 ? "auto" : "none";
        }
      });

      // Map the recorded 3.0–10.7s sequence onto one unit of scroll.
      tl.to(wordmarkRef.current, { opacity: 0, duration: 0.085 }, 0.115)
        .to(beat1FooterRef.current, { opacity: 0, y: 10, duration: 0.07 }, 0.12)
        .fromTo(
          beat2Ref.current,
          { opacity: 0, y: 18 },
          { opacity: 1, y: 0, duration: 0.065, ease: "sine.out" },
          0.165
        )
        .to(beat2Ref.current, { opacity: 0, duration: 0.035 }, 0.35)
        .to(courtDuskRef.current, { opacity: 1, duration: 0.048 }, 0.355)
        .fromTo(
          courtDuskRef.current,
          { scale: 1.24, yPercent: 5 },
          { scale: 1, yPercent: 0, duration: 0.46, ease: "sine.inOut" },
          0.365
        )
        .fromTo(
          beat3Ref.current,
          { opacity: 0, y: 12 },
          { opacity: 1, y: 0, duration: 0.21, ease: "sine.inOut" },
          0.385
        )
        .to(beat3Ref.current, { opacity: 0, duration: 0.05 }, 0.79)
        .to(courtAerialRef.current, { opacity: 1, duration: 0.024 }, 0.816)
        .fromTo(
          beat4Ref.current,
          { autoAlpha: 0, y: 18 },
          { autoAlpha: 1, y: 0, duration: 0.095, ease: "sine.out" },
          0.825
        )
        .to({}, { duration: 0.08 }, 0.92);
    }, track);

    return () => {
      observer.disconnect();
      header?.classList.remove("over-court");
      ctx.revert();
    };
  }, [reducedMotion]);

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    if (reducedMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    pointerRef.current = {
      x: ((e.clientX - rect.left) / rect.width) * 2 - 1,
      y: ((e.clientY - rect.top) / rect.height) * 2 - 1,
    };
  };

  const handleMouseLeave = () => {
    pointerRef.current = { x: 0, y: 0 };
  };

  const scrollToFraction = (fraction: number) => {
    const track = trackRef.current;
    if (!track) return;
    const maxScroll = Math.max(0, track.offsetHeight - window.innerHeight);
    window.scrollTo({
      top: track.offsetTop + Math.round(maxScroll * fraction),
      behavior: "smooth",
    });
  };

  const handleCenterCueClick = () => {
    if (progressRef.current >= 0.86) {
      const intro = document.getElementById("turf-booking");
      if (intro) {
        intro.scrollIntoView({ behavior: "smooth" });
        return;
      }
    }
    const next = Math.min(0.95, progressRef.current + 0.26);
    scrollToFraction(next);
  };

  const handleSkipOrReplay = () => {
    if (progressRef.current >= 0.88) {
      scrollToFraction(0);
    } else {
      scrollToFraction(0.94);
    }
  };

  if (reducedMotion) {
    return (
      <section className="relative -mt-16 flex min-h-screen w-full items-center overflow-hidden bg-[#0F100F] px-5 pb-16 pt-28 text-[#F5F4EE] sm:px-12">
        <Image
          src={ASSETS.TURFS.PITCHSIDE_ROOFTOP}
          alt="Floodlit sports courts at dusk"
          fill
          priority
          sizes="100vw"
          className="object-cover opacity-55"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#0F100F]/90 via-[#0F100F]/65 to-[#0F100F]/35"
        />
        <div className="relative z-10 mx-auto w-full max-w-6xl">
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#D9E83A]">
            05 / COURT RESERVATIONS
          </p>
          <h1 className="mt-3 max-w-2xl text-4xl font-bold leading-[0.96] tracking-[-0.035em] text-[#F5F4EE] sm:text-7xl">
            Your court is waiting.
          </h1>
          <p className="mt-4 max-w-md text-sm leading-relaxed text-[#A1A19A] sm:text-base">
            An early morning session or a match after work. Find a time and get playing.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href={LANDING_ROUTES.TURF_BOOKING}
              className="inline-flex items-center gap-2 rounded-[2px] bg-[#F5F4EE] px-6 py-3 text-xs font-bold uppercase tracking-[0.14em] text-[#141513] transition-colors hover:bg-[#D9E83A]"
            >
              Find a court <span aria-hidden="true">&#8599;</span>
            </Link>
            <Link
              href={LANDING_ROUTES.RECENT_MATCHES}
              className="inline-flex items-center gap-2 rounded-[2px] border border-white/25 bg-black/40 px-6 py-3 text-xs font-bold uppercase tracking-[0.14em] text-[#F5F4EE] backdrop-blur-md transition-colors hover:border-[#D9E83A] hover:text-[#D9E83A]"
            >
              Explore matches <span aria-hidden="true">&#8599;</span>
            </Link>
          </div>
        </div>
      </section>
    );
  }

  return (
    <div ref={trackRef} className="relative -mt-16 h-[460vh] bg-[#0F100F]">
      <section
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        aria-label="TeamUp Interactive Hero"
        className="sticky top-0 flex h-[100dvh] w-full items-center justify-center overflow-hidden bg-[#0F100F] text-[#F5F4EE]"
      >
        {/* Subtle Charcoal Studio Vignette (Beats 01 & 02) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0 bg-[radial-gradient(circle_at_58%_45%,rgba(255,255,255,0.06),transparent_55%),linear-gradient(180deg,#0E0F0E_0%,#141513_55%,#0B0C0B_100%)]"
        />

        <div
          ref={courtDuskRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[2] opacity-0"
        >
          <Image
            src="/images/turfs/padel-dusk.webp"
            alt=""
            fill
            unoptimized
            loading="eager"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-linear-to-r from-black/55 via-black/15 to-black/25" />
        </div>
        <div
          ref={courtAerialRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[3] bg-[#101313] opacity-0"
        >
          <div className="absolute inset-0 scale-110 bg-[url('/images/turfs/multisport-aerial.webp')] bg-cover bg-center opacity-45 blur-xl md:hidden" />
          <Image
            src="/images/turfs/multisport-aerial.webp"
            alt=""
            fill
            unoptimized
            loading="eager"
            className="object-contain object-[center_32%] md:object-fill"
          />
          <div className="absolute inset-0 bg-linear-to-t from-black/65 via-transparent to-black/20 md:bg-linear-to-r md:from-black/65 md:via-black/15 md:to-black/20" />
        </div>

        {/* BEAT 01 BACKGROUND WORDMARK (Sits BEHIND the 3D Racket & Ball) */}
        <div
          ref={wordmarkRef}
          aria-hidden="true"
          className="pointer-events-none relative z-10 flex w-full -translate-y-[10svh] items-center justify-center px-4 will-change-transform sm:translate-y-0"
        >
          <span className="select-none text-center text-[clamp(2.9rem,19.5vw,21vw)] font-black uppercase leading-[0.88] tracking-[-0.06em] text-[#DAD7D0]">
            TEAMUP
          </span>
        </div>

        {/* 3D Carbon-Fiber Padel Racket & Neon Chartreuse Ball (Sits IN FRONT of wordmark) */}
        {webglAvailable && (
          <RacketBallCanvas
            landing={landing}
            progressRef={progressRef}
            pointerRef={pointerRef}
            onWebGLError={handleWebGLError}
          />
        )}

        {/* BEAT 01 BOTTOM-LEFT TAGLINE */}
        <div
          ref={beat1FooterRef}
          className="pointer-events-none absolute inset-x-0 bottom-[max(88px,13svh)] z-30 mx-auto max-w-6xl px-5 will-change-transform sm:bottom-[13%] sm:px-[5vw]"
        >
          <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#8B8C84]">
            TURFS &bull; MATCHES &bull; TOURNAMENTS
          </p>
          <p className="mt-1.5 text-xl font-medium tracking-[-0.02em] text-[#F5F4EE] sm:text-2xl">
            A better way to play.
          </p>
        </div>

        {/* BEAT 02: First stroke */}
        <div
          ref={beat2Ref}
          style={{ opacity: 0 }}
          className="pointer-events-none absolute inset-x-0 bottom-[max(92px,14svh)] z-30 mx-auto px-5 will-change-transform sm:px-[5vw]"
        >
          <div className="text-left">
            <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#8B8C84] sm:text-[11px]">
              02 / THE FIRST STROKE
            </p>
            <h1 className="mt-2.5 text-[clamp(1.85rem,min(7.6vw,11svh),8rem)] font-medium leading-[0.98] tracking-[-0.065em] text-[#F5F4EE]">
              Every great
              <br />
              rally starts
              <br />
              somewhere.
            </h1>
            <p className="mt-3 max-w-[32ch] text-xs leading-snug text-[#A1A19A] sm:text-sm">
              From the first serve to the final point, padel brings people together.
            </p>
          </div>
        </div>

        {/* BEAT 03: "Made for the game." */}
        <div
          ref={beat3Ref}
          style={{ opacity: 0 }}
          className="pointer-events-none absolute inset-x-0 bottom-[max(92px,14svh)] z-30 mx-auto px-5 will-change-transform sm:px-[5vw]"
        >
          <div className="text-left">
            <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#d5d5ca] sm:text-[11px]">
              03 / ENTER THE COURT
            </p>
            <h2 className="mt-2.5 text-[clamp(1.85rem,min(7.6vw,11svh),8rem)] font-medium leading-[0.98] tracking-[-0.065em] text-[#F5F4EE]">
              Made for
              <br />
              the game.
            </h2>
            <p className="mt-3 max-w-[32ch] text-xs leading-snug text-[#D4D4CE] sm:text-sm">
              Floodlit courts and open matches for first-time players and regulars alike.
            </p>
          </div>
        </div>

        {/* BEAT 04-05: "Your court is waiting." + CTAs */}
        <div
          ref={beat4Ref}
          data-grounds=""
          style={{ opacity: 0, pointerEvents: "none" }}
          className="absolute inset-x-0 bottom-[max(92px,14svh)] z-30 mx-auto px-5 will-change-transform sm:px-[5vw] md:bottom-auto md:top-[max(78px,14svh)] md:[&_h2]:text-[min(5.3vw,8svh)] md:[&_p:nth-of-type(2)]:hidden lg:[@media(min-height:760px)]:[&_p:nth-of-type(2)]:block"
        >
          <div className="text-left">
            <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#d5d5ca] sm:text-[11px]">
              04 / THE CLUB GROUNDS
            </p>
            <h2 className="mt-2.5 text-[clamp(1.85rem,min(7.6vw,11svh),8rem)] font-medium leading-[0.98] tracking-[-0.065em] text-[#F5F4EE]">
              Your court
              <br />
              is waiting.
            </h2>
            <p className="mt-3 max-w-[32ch] text-xs leading-snug text-[#D4D4CE] sm:text-sm">
              An early morning session or a match after work. Find a time and get playing.
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <a
                href="#turf-booking"
                className="inline-flex items-center gap-2 rounded-[2px] bg-[#F5F4EE] px-5 py-2.5 text-xs font-bold uppercase tracking-[0.12em] text-[#141513] transition-colors hover:bg-[#D9E83A]"
              >
                Find a court <span aria-hidden="true">&#8599;</span>
              </a>
            </div>
          </div>
        </div>

        <CourtSpots visible={showSpots} />

        {/* Bottom Editorial Chapter HUD */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-30 px-5 pb-[max(18px,env(safe-area-inset-bottom))] sm:px-[5vw] sm:pb-[3vh]">
          <div className="relative mx-auto grid grid-cols-2 items-end gap-3 border-t border-white/30 pt-3 sm:grid-cols-3 sm:gap-4">
            {/* Left: Chapter Index + Hairline Rule */}
            <div className="flex flex-col gap-2">
              <span
                ref={chapterLabelRef}
                className="truncate text-[10px] font-semibold uppercase tracking-[0.15em] text-[#F5F4EE]/90 sm:tracking-[0.2em]"
              >
                01 THE FIRST SERVE
              </span>
              <div className="absolute inset-x-0 -top-px h-px overflow-hidden">
                <div
                  ref={chapterBarRef}
                  style={{ transform: "scaleX(0.08)" }}
                  className="h-full w-full origin-left bg-[#F5F4EE]"
                />
              </div>
            </div>

            {/* Center: Scroll Cue */}
            <div className="hidden justify-center sm:flex">
              <button
                ref={centerCueRef}
                type="button"
                onClick={handleCenterCueClick}
                className="pointer-events-auto cursor-pointer text-[10px] font-semibold uppercase tracking-[0.22em] text-[#F5F4EE]/75 transition-colors hover:text-[#D9E83A]"
              >
                SCROLL TO EXPLORE &darr;
              </button>
            </div>

            {/* Right: Skip / Replay */}
            <div className="flex justify-end">
              <button
                ref={skipBtnRef}
                type="button"
                onClick={handleSkipOrReplay}
                className="pointer-events-auto cursor-pointer text-right text-[10px] font-semibold uppercase tracking-[0.15em] text-[#F5F4EE]/80 transition-colors hover:text-[#D9E83A] sm:tracking-[0.22em]"
              >
                SKIP INTRODUCTION
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

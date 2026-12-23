"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { FEATURED_TURFS, turfBooking } from "@/content/LandingPanel/Home/turfs";

export default function TurfBooking() {
  const [activeId, setActiveId] = useState<string>(FEATURED_TURFS[0]?.id ?? "");
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [pointer, setPointer] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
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

  const handleMouseMove = (id: string, e: React.MouseEvent<HTMLDivElement>) => {
    if (reducedMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;
    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
    setHoveredId(id);
    setPointer({ x: nx, y: ny });
  };

  const handleMouseLeave = () => {
    setHoveredId(null);
    setPointer({ x: 0, y: 0 });
  };

  return (
    <section id="turf-booking" className="scroll-mt-16 bg-[#20332c] py-20">
      <div className="mx-auto max-w-6xl px-5 sm:px-6 lg:px-8">
        <div className="mb-10 text-left">
          <span className="text-xs font-semibold uppercase tracking-[0.22em] text-[#ccd7ce]">
            {turfBooking.eyebrow}
          </span>
          <h2 className="mt-4 text-5xl font-medium leading-[.95] tracking-[-.06em] text-[#f5f4ee] md:text-8xl">
            {turfBooking.titleFirstLine}<br />{turfBooking.titleSecondLine}
          </h2>
          <p className="mt-4 text-sm text-[#d4dfd8]">
            {turfBooking.description}
          </p>
        </div>

        {/* Kiln-style Spring-Expanding Image Cards with Opposite Hover Parallax */}
        <div className="flex flex-col gap-3 lg:h-[460px] lg:flex-row">
          {FEATURED_TURFS.map((turf) => {
            const isActive = activeId === turf.id;
            const isHovered = hoveredId === turf.id && !reducedMotion;
            const px = isHovered ? pointer.x : 0;
            const py = isHovered ? pointer.y : 0;

            return (
              <div
                key={turf.id}
                role="button"
                tabIndex={0}
                aria-expanded={isActive}
                title={`${turf.description} · ${turf.address} · ${turf.surfaceType}`}
                onMouseEnter={() => setActiveId(turf.id)}
                onMouseMove={(e) => handleMouseMove(turf.id, e)}
                onMouseLeave={handleMouseLeave}
                onFocus={() => setActiveId(turf.id)}
                onClick={() => setActiveId(turf.id)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setActiveId(turf.id);
                  }
                }}
                style={{
                  transform: isHovered
                    ? `perspective(900px) rotateX(${-py * 4.5}deg) rotateY(${px * 6}deg)`
                    : "perspective(900px) rotateX(0deg) rotateY(0deg)",
                  transition: isHovered
                    ? "flex 520ms cubic-bezier(0.22, 1, 0.36, 1), transform 90ms linear"
                    : "flex 520ms cubic-bezier(0.22, 1, 0.36, 1), transform 450ms cubic-bezier(0.22, 1, 0.36, 1)",
                }}
                className={`group relative cursor-pointer overflow-hidden rounded-[22px] bg-[#0b1f14] text-left outline-none focus-visible:ring-2 focus-visible:ring-[#a3e635] ${
                  isActive
                    ? "h-[360px] lg:h-full lg:flex-[2.6]"
                    : "h-[110px] lg:h-full lg:flex-[1]"
                }`}
              >
                <Image
                  src={turf.imageUrl}
                  alt={turf.name}
                  fill
                  sizes="(max-width: 1024px) 100vw, 45vw"
                  style={{
                    transform: isHovered
                      ? `translate3d(${-px * 44}px, ${-py * 22}px, 0) scale(1.22)`
                      : isActive
                        ? "translate3d(0, 0, 0) scale(1.06)"
                        : "translate3d(0, 0, 0) scale(1.02)",
                    transition: isHovered
                      ? "transform 90ms linear, filter 300ms ease"
                      : "transform 500ms cubic-bezier(0.22, 1, 0.36, 1), filter 400ms ease",
                  }}
                  className={`object-cover ${isActive ? "brightness-100" : "brightness-75"}`}
                />

                {/* Cursor-Following Spotlight Sheen */}
                <div
                  aria-hidden="true"
                  style={{
                    opacity: isHovered ? 1 : 0,
                    background: `radial-gradient(circle 240px at ${((px + 1) * 50).toFixed(1)}% ${((py + 1) * 50).toFixed(1)}%, rgba(217, 249, 157, 0.16), transparent 70%)`,
                  }}
                  className="pointer-events-none absolute inset-0 z-10 transition-opacity duration-300"
                />

                {/* Cinematic Gradient Scrim */}
                <div
                  aria-hidden="true"
                  className={`absolute inset-0 transition-opacity duration-500 ${
                    isActive
                      ? "bg-gradient-to-t from-black/90 via-black/30 to-black/45"
                      : "bg-gradient-to-t from-black/85 via-black/45 to-black/55"
                  }`}
                />

                {/* Top Bar: Rating Badge + Expand/Close Circle */}
                <div className="relative z-10 flex items-center justify-between gap-2 p-4 sm:p-5">
                  <span className="truncate rounded-full border border-white/15 bg-black/35 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-white/90 backdrop-blur-md">
                    {turf.rating} ★ ({turf.reviewCount}) · {turf.location}
                  </span>

                  <span
                    aria-hidden="true"
                    className={`flex size-7 shrink-0 items-center justify-center rounded-full border border-white/25 bg-black/35 text-xs font-medium text-white backdrop-blur-md transition-transform duration-300 ${
                      isActive ? "rotate-45 bg-white/20" : "rotate-0"
                    }`}
                  >
                    +
                  </span>
                </div>

                {/* Bottom Content (fixed-width inner wrapper prevents text re-wrapping during spring transition) */}
                <div className="absolute inset-x-0 bottom-0 z-10 p-5 sm:p-6">
                  <h3 className="truncate font-editorial text-xl font-bold tracking-tight text-white sm:text-2xl">
                    {turf.name}
                  </h3>

                  <div
                    className={`overflow-hidden transition-all duration-300 ${
                      isActive
                        ? "mt-3 max-h-48 opacity-100"
                        : "mt-0 max-h-0 opacity-0"
                    }`}
                  >
                    <div className="w-full max-w-[300px] space-y-2.5 sm:w-[360px] sm:max-w-none">
                      <p className="text-xs leading-relaxed text-[#d4e2da]">
                        {turf.sports.join(" · ")} — {turf.facilities.join(" · ")}
                      </p>

                      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                        <div>
                          <span className="text-lg font-bold text-[#d9f99d]">
                            {turf.currency}
                            {turf.pricePerHour.toLocaleString("en-IN")}
                          </span>
                          <span className="ml-1 text-xs text-white/75">{turfBooking.rateUnit}</span>
                        </div>

                        <span className="rounded-full border border-white/20 bg-white/10 px-3 py-1 text-[11px] font-semibold text-white backdrop-blur-md">
                          {turf.timings}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

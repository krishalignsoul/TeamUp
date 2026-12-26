"use client";

import Image from "next/image";
import { CARD_ACCENT_COLORS } from "@/config/landingpanel/theme.config";
import { useEffect, useRef, useState } from "react";
import { PLAYER_REVIEWS, reviewSection } from "@/content/LandingPanel/Home/reviews";

function StarRating({ rating }: { rating: number }) {
  return (
    <div className="flex items-center gap-0.5" aria-label={`${rating} out of 5 stars`}>
      {Array.from({ length: 5 }).map((_, index) => (
        <svg
          key={index}
          className={`h-3.5 w-3.5 ${index < rating ? "fill-white text-white" : "fill-white/30 text-white/30"}`}
          viewBox="0 0 20 20"
          aria-hidden="true"
        >
          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
        </svg>
      ))}
    </div>
  );
}

export default function Reviews() {
  const ringItems = [...PLAYER_REVIEWS, ...PLAYER_REVIEWS];
  const total = ringItems.length;
  const angleStep = 360 / Math.max(total, 1);
  const radius = 420;

  const [rotation, setRotation] = useState(0);
  const [hoveredKey, setHoveredKey] = useState<string | null>(null);
  const [isPaused, setIsPaused] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  const dragStartX = useRef(0);
  const dragStartRotation = useRef(0);
  const didDrag = useRef(false);

  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (isPaused || isDragging || prefersReducedMotion) return;

    let frameId: number;
    const animate = () => {
      setRotation((prev) => prev - 0.14);
      frameId = requestAnimationFrame(animate);
    };
    frameId = requestAnimationFrame(animate);

    return () => cancelAnimationFrame(frameId);
  }, [isPaused, isDragging]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    setIsDragging(true);
    dragStartX.current = e.clientX;
    dragStartRotation.current = rotation;
    didDrag.current = false;
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    const deltaX = e.clientX - dragStartX.current;
    if (Math.abs(deltaX) > 4) {
      didDrag.current = true;
    }
    setRotation(dragStartRotation.current + deltaX * 0.35);
  };

  const handlePointerUp = () => {
    setIsDragging(false);
  };

  return (
    <section id="player-reviews" className="overflow-hidden border-t border-white/60 py-20">
      <div className="mx-auto max-w-6xl px-5 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="space-y-1.5">
            <h2 className="text-3xl font-bold tracking-tight text-[#0f1a14] sm:text-4xl">
              {reviewSection.title}
            </h2>
            <p className="text-base text-[#4b6355]">
              {reviewSection.description}
            </p>
          </div>
          {PLAYER_REVIEWS.some((review) => review.isSample) && (
            <span className="inline-flex w-fit items-center rounded-full border border-[#e3e8e4] bg-[#f8faf8] px-3 py-1 text-xs font-medium text-[#6b8576]">
              {reviewSection.sample}
            </span>
          )}
        </div>
      </div>

      {/* True 3D Cylinder Ring Stage */}
      <div
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onMouseLeave={() => {
          setIsDragging(false);
          setIsPaused(false);
          setHoveredKey(null);
        }}
        className={`relative mx-auto flex h-[350px] w-full max-w-[1440px] touch-pan-y select-none items-center justify-center sm:h-[440px] ${
          isDragging ? "cursor-grabbing" : "cursor-grab"
        }`}
        style={{ perspective: "1200px" }}
      >
        {/* Soft floor shadow beneath cylinder */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-4 h-12 w-[min(90vw,540px)] rounded-full bg-[#0b1f14]/15 blur-2xl"
        />

        {/* 3D Rotating Cylinder */}
        <div
          className="relative -mt-4 flex scale-[0.55] items-center justify-center sm:scale-[0.82] lg:scale-100"
          style={{
            transformStyle: "preserve-3d",
            transform: `rotateX(-11deg) rotateY(${rotation}deg)`,
          }}
        >
          {ringItems.map((item, idx) => {
            const cardKey = `${item.id}-${idx}`;
            const isShowingReview = hoveredKey === cardKey;
            const cardAngle = idx * angleStep;
            const overlayBg = CARD_ACCENT_COLORS[idx % CARD_ACCENT_COLORS.length];

            return (
              <button
                key={cardKey}
                type="button"
                onMouseEnter={() => {
                  if (!isDragging) {
                    setHoveredKey(cardKey);
                    setIsPaused(true);
                  }
                }}
                onMouseLeave={() => {
                  setHoveredKey(null);
                  setIsPaused(false);
                }}
                onFocus={() => {
                  setHoveredKey(cardKey);
                  setIsPaused(true);
                }}
                onBlur={() => {
                  setHoveredKey(null);
                  setIsPaused(false);
                }}
                onClick={() => {
                  if (didDrag.current) return;
                  setHoveredKey((prev) => (prev === cardKey ? null : cardKey));
                  setIsPaused((prev) => (hoveredKey === cardKey ? false : !prev));
                }}
                onKeyDown={(e) => {
                  if (e.key === "Escape") {
                    setHoveredKey(null);
                    setIsPaused(false);
                  }
                }}
                aria-expanded={isShowingReview}
                aria-label={`${item.playerName} review: ${item.review}`}
                style={{
                  transform: `rotateY(${cardAngle}deg) translateZ(${radius}px)`,
                  backfaceVisibility: "visible",
                }}
                className="group absolute h-[245px] w-[176px] overflow-hidden rounded-[16px] border border-[#e3e8e4] bg-[#0b1f14] text-left shadow-xl transition-[border-color] duration-200 hover:border-[#a3e635] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#16a34a]"
              >
                {/* Player Portrait Photo */}
                <Image
                  src={item.avatarUrl}
                  alt={`${item.playerName} portrait`}
                  fill
                  sizes="176px"
                  draggable={false}
                  className="pointer-events-none object-cover"
                />

                {/* Bottom Name Overlay */}
                <div
                  className={`absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0b1f14]/90 via-[#0b1f14]/45 to-transparent p-3 text-white transition-opacity duration-200 ${
                    isShowingReview ? "opacity-0" : "opacity-100"
                  }`}
                >
                  <p className="truncate text-small font-bold leading-tight">{item.playerName}</p>
                  <p className="truncate text-micro text-white/80">{item.role} · {item.sport}</p>
                </div>

                {/* Solid Review Overlay on Hover / Focus / Tap */}
                <div
                  className={`absolute inset-0 flex flex-col justify-between p-3.5 text-white transition-opacity duration-200 ${overlayBg} ${
                    isShowingReview ? "opacity-100" : "pointer-events-none opacity-0"
                  }`}
                >
                  <div className="space-y-1.5">
                    <StarRating rating={item.rating} />
                    <p className="text-review leading-[1.38] text-white/95">
                      {item.review}
                    </p>
                  </div>

                  <div className="pt-1.5">
                    <p className="truncate text-desc-caption font-bold text-white">{item.playerName}</p>
                    <p className="truncate text-micro text-white/75">{item.role} · {item.sport}</p>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}

"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

export interface EyeButtonProps {
  label: string;
  href?: string;
  type?: "button" | "submit" | "reset";
  variant?: "outline" | "lime" | "primary";
  ariaCurrent?: "page" | undefined;
  onClick?: () => void;
  className?: string;
}

const VARIANT_CLASSES = {
  outline:
    "border border-[#3b5a48] bg-[#0b1f14] text-white hover:border-[#a3e635]/70 hover:bg-[#163a26]",
  lime: "bg-[#a3e635] text-[#0b1f14] hover:bg-[#bef264]",
  primary: "bg-[#16a34a] text-white hover:bg-[#15803d]",
};

export function EyeButton({
  label,
  href,
  type = "button",
  variant = "lime",
  ariaCurrent,
  onClick,
  className = "",
}: EyeButtonProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [pupilOffset, setPupilOffset] = useState({ x: 0, y: 0 });
  const [isBlinking, setIsBlinking] = useState(false);

  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReducedMotion) return;

    const handlePointerMove = (e: PointerEvent) => {
      const el = containerRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;
      const dx = e.clientX - centerX;
      const dy = e.clientY - centerY;
      const angle = Math.atan2(dy, dx);
      const distance = Math.min(Math.hypot(dx, dy) / 35, 1) * 3.2;

      setPupilOffset({
        x: Math.cos(angle) * distance,
        y: Math.sin(angle) * distance,
      });
    };

    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    return () => window.removeEventListener("pointermove", handlePointerMove);
  }, []);

  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReducedMotion) return;

    let blinkTimeout: ReturnType<typeof setTimeout>;
    let resetTimeout: ReturnType<typeof setTimeout>;

    const scheduleBlink = () => {
      const delay = 2600 + Math.random() * 2800;
      blinkTimeout = setTimeout(() => {
        setIsBlinking(true);
        resetTimeout = setTimeout(() => {
          setIsBlinking(false);
          scheduleBlink();
        }, 140);
      }, delay);
    };

    scheduleBlink();
    return () => {
      clearTimeout(blinkTimeout);
      clearTimeout(resetTimeout);
    };
  }, []);

  const eyesContent = (
    <span
      ref={containerRef}
      aria-hidden="true"
      className="inline-flex items-center gap-0.5"
    >
      {[0, 1].map((eye) => (
        <span
          key={eye}
          className="relative flex h-4 w-3.5 items-center justify-center overflow-hidden rounded-full border border-[#0b1f14]/25 bg-white shadow-inner transition-transform duration-100"
          style={{
            transform: isBlinking ? "scaleY(0.12)" : "scaleY(1)",
          }}
        >
          <span
            className="h-2 w-2 rounded-full bg-[#0b1f14] transition-transform duration-75 ease-out"
            style={{
              transform: `translate3d(${pupilOffset.x}px, ${pupilOffset.y}px, 0)`,
            }}
          >
            <span className="ml-0.5 mt-0.5 block h-0.5 w-0.5 rounded-full bg-white" />
          </span>
        </span>
      ))}
    </span>
  );

  const sharedClasses = `group inline-flex items-center justify-center gap-2 rounded-full px-4 py-2 text-button-md font-semibold transition-all duration-150 active:scale-[0.98] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#a3e635] ${VARIANT_CLASSES[variant]} ${className}`;

  if (href) {
    return (
      <Link href={href} onClick={onClick} aria-current={ariaCurrent} className={sharedClasses}>
        <span>{label}</span>
        {eyesContent}
      </Link>
    );
  }

  return (
    <button type={type} onClick={onClick} className={sharedClasses}>
      <span>{label}</span>
      {eyesContent}
    </button>
  );
}

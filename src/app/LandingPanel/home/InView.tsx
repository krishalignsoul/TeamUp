"use client";

import { useEffect, useRef } from "react";

interface InViewProps {
  children: React.ReactNode;
  className?: string;
  /** How much of it has to be on screen, from 0 to 1. */
  amount?: number;
}

/**
 * Marks its element with data-inview="true" the first time it is seen, so CSS can play an entrance.
 * Without JavaScript the attribute is never set and everything shows in its finished state.
 */
export default function InView({ children, className, amount = 0.25 }: InViewProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        element.dataset.inview = String(entry.isIntersecting);
        if (entry.isIntersecting) observer.disconnect();
      },
      { threshold: amount },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [amount]);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}

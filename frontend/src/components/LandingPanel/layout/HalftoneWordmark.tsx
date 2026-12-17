"use client";

import { useEffect, useRef } from "react";

export interface HalftoneWordmarkProps {
  text?: string;
}

export default function HalftoneWordmark({ text = "TEAMUP" }: HalftoneWordmarkProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let animationFrameId = 0;
    let pointerX = -9999;
    let pointerY = -9999;

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const renderHalftone = () => {
      const parent = canvas.parentElement;
      if (!parent) return;

      const width = parent.clientWidth;
      const height = parent.clientHeight;
      if (width === 0 || height === 0) return;

      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      // Offscreen canvas to sample letterforms
      const offscreen = document.createElement("canvas");
      offscreen.width = width;
      offscreen.height = height;
      const offCtx = offscreen.getContext("2d");
      if (!offCtx) return;

      const fontSize = Math.min(Math.max(width * 0.19, 72), 230);
      offCtx.fillStyle = "#ffffff";
      offCtx.font = `900 ${fontSize}px Inter, system-ui, -apple-system, sans-serif`;
      offCtx.textAlign = "center";
      offCtx.textBaseline = "bottom";
      offCtx.fillText(text, width / 2, height + fontSize * 0.08);

      const imageData = offCtx.getImageData(0, 0, width, height).data;

      const step = width < 640 ? 6 : 8;
      const shapeRadius = step * 0.34;

      for (let y = 0; y < height; y += step) {
        // Vertical fade from top (transparent) to bottom (visible)
        const verticalFade = Math.pow(y / height, 1.35);
        if (verticalFade < 0.05) continue;

        for (let x = 0; x < width; x += step) {
          const px = Math.min(Math.floor(x + step / 2), width - 1);
          const py = Math.min(Math.floor(y + step / 2), height - 1);
          const alpha = imageData[(py * width + px) * 4 + 3] / 255;

          // Subtle background dot grid + stronger letter cutout (matching ReactBits halftone)
          const isLetter = alpha > 0.35;
          const baseOpacity = isLetter ? 0.06 : 0.22;

          const dist = Math.hypot(x - pointerX, y - pointerY);
          const hoverBoost = !prefersReducedMotion && dist < 110 ? (1 - dist / 110) * 0.28 : 0;

          const finalAlpha = Math.min((baseOpacity + hoverBoost) * verticalFade, 0.55);
          if (finalAlpha <= 0.015) continue;

          ctx.fillStyle = hoverBoost > 0.06
            ? `rgba(163, 230, 53, ${finalAlpha})`
            : `rgba(183, 209, 193, ${finalAlpha})`;

          const cx = x + step / 2;
          const cy = y + step / 2;
          const shapeType = ((x / step) + (y / step)) % 3;

          if (shapeType === 0) {
            // Circle
            ctx.beginPath();
            ctx.arc(cx, cy, shapeRadius, 0, Math.PI * 2);
            ctx.fill();
          } else if (shapeType === 1) {
            // Square
            ctx.fillRect(cx - shapeRadius, cy - shapeRadius, shapeRadius * 2, shapeRadius * 2);
          } else {
            // Triangle
            ctx.beginPath();
            ctx.moveTo(cx, cy - shapeRadius);
            ctx.lineTo(cx + shapeRadius, cy + shapeRadius);
            ctx.lineTo(cx - shapeRadius, cy + shapeRadius);
            ctx.closePath();
            ctx.fill();
          }
        }
      }
    };

    const scheduleRender = () => {
      cancelAnimationFrame(animationFrameId);
      animationFrameId = requestAnimationFrame(renderHalftone);
    };

    const handlePointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointerX = e.clientX - rect.left;
      pointerY = e.clientY - rect.top;
      scheduleRender();
    };

    const handlePointerLeave = () => {
      pointerX = -9999;
      pointerY = -9999;
      scheduleRender();
    };

    renderHalftone();
    window.addEventListener("resize", scheduleRender);

    const footerEl = canvas.closest("footer");
    if (footerEl && !prefersReducedMotion) {
      footerEl.addEventListener("pointermove", handlePointerMove);
      footerEl.addEventListener("pointerleave", handlePointerLeave);
    }

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener("resize", scheduleRender);
      if (footerEl && !prefersReducedMotion) {
        footerEl.removeEventListener("pointermove", handlePointerMove);
        footerEl.removeEventListener("pointerleave", handlePointerLeave);
      }
    };
  }, [text]);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 bottom-0 z-0 h-[170px] select-none overflow-hidden sm:h-[210px]"
    >
      <canvas ref={canvasRef} className="block h-full w-full" />
    </div>
  );
}

"use client";

import Image from "next/image";
import { useEffect, useImperativeHandle, useRef, type Ref } from "react";
import { ASSETS } from "@/constants/assets";
import { createRollingBall, type BallHandle, type BallKind } from "./ballShader";

interface RollingBallProps {
  ref: Ref<BallHandle>;
  kind: BallKind;
  /** Sets the width of the canvas. The ball itself is 2 / 4.6 of it; the rest is room for the shadow. */
  className?: string;
}

/** Sits at the top left of its positioned parent until moveTo() is called. */
export default function RollingBall({ ref, kind, className = "" }: RollingBallProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const boxRef = useRef<HTMLSpanElement>(null);
  const ballRef = useRef<BallHandle | null>(null);

  useImperativeHandle(ref, () => ({
    moveTo(x, y) {
      boxRef.current?.style.setProperty("translate", `${x}px ${y}px`);
      ballRef.current?.moveTo(x, y);
    },
  }));

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    ballRef.current = createRollingBall(canvas, kind);
    if (ballRef.current && boxRef.current) boxRef.current.dataset.live = "true";
    return () => {
      ballRef.current = null;
    };
  }, [kind]);

  return (
    <span ref={boxRef} aria-hidden="true" className="group/ball pointer-events-none absolute left-0 top-0 z-10">
      <span className={`absolute block aspect-square -translate-x-1/2 -translate-y-1/2 ${className}`}>
        <Image
          src={ASSETS.GEAR.FOOTBALL_STILL}
          alt=""
          fill
          sizes="240px"
          className="object-contain group-data-[live=true]/ball:hidden"
        />
        <canvas ref={canvasRef} className="absolute inset-0 size-full" />
      </span>
    </span>
  );
}

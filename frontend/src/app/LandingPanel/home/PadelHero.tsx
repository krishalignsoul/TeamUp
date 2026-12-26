"use client";

import Court from "./Court";
import gsap from "gsap";
import Link from "next/link";
import { useLayoutEffect, useRef } from "react";
import { ROUTES } from "@/constants/routes";
import styles from "./PadelHero.module.css";
import { padelHero } from "@/content/LandingPanel/Home/hero";

const head = "M200 14 C70 14 16 78 18 194 C20 315 104 418 164 483 L175 530 H225 L236 483 C296 418 380 315 382 194 C384 78 330 14 200 14Z";
const bridge = "M126 384 Q200 410 274 384 Q292 382 278 403 L212 474 Q200 485 188 474 L122 403 Q108 382 126 384Z";
const holes = [5,7,9,9,9,9,9,7,7,5].flatMap((count,row) =>
  Array.from({length:count},(_,col) => {
    const x = 200 + (col - (count-1)/2)*35;
    const y = 76 + row*31;
    return "M"+(x-9)+" "+y+"a9 10 0 1 0 18 0a9 10 0 1 0 -18 0";
  })
).join("");

function Racket() {
  return (
    <svg viewBox="0 0 420 760" className={styles.racket} aria-hidden="true">
      <defs>
        <linearGradient id="carbon" x2=".85" y2="1">
          <stop stopColor="#171719"/><stop offset=".29" stopColor="#858380"/>
          <stop offset=".52" stopColor="#444345"/><stop offset="1" stopColor="#09090a"/>
        </linearGradient>
        <linearGradient id="rim">
          {["#080809","#595959","#faf9f3","#343437","#111","#929291","#151516"].map((color,i) =>
            <stop key={i} offset={i/6} stopColor={color}/>)}
        </linearGradient>
        <pattern id="weave" width="8" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(11)">
          <path fill="#fff" opacity=".19" d="M0 0H8V5H0Z"/>
          <path stroke="#000" opacity=".28" d="M0 6H8M2 0V6M6 6V12"/>
        </pattern>
        <mask id="face">
          <path d={head} fill="white"/>
          <path d={holes+bridge}/>
        </mask>
      </defs>
      <rect x="171" y="490" width="58" height="260" rx="10" fill="url(#rim)"/>
      {Array.from({length:14},(_,i) =>
        <path key={i} transform={`translate(0 ${520+i*16})`} d="M170 0L230 12V28L170 16Z" fill="url(#rim)" stroke="#050505"/>)}
      <path d={head+bridge} fillRule="evenodd" transform="translate(-16 5)" fill="#09090a" stroke="url(#rim)" strokeWidth="6"/>
      <path d={head} fill="#09090a" mask="url(#face)" transform="translate(-5 3)"/>
      <g mask="url(#face)">
        <path d={head} fill="url(#carbon)"/>
        <path d={head} fill="url(#weave)" stroke="url(#rim)" strokeWidth="17"/>
        <path d={holes} fill="none" stroke="#ccc" opacity=".42" strokeWidth="2"/>
        <path d={bridge} fill="none" stroke="url(#rim)" strokeWidth="9"/>
        <text x="200" y="48" textAnchor="middle" fill="#ecebe3" fontSize="16" letterSpacing="4">{padelHero.wordmark}</text>
      </g>
    </svg>
  );
}

export default function PadelHero() {
  const track = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    const root = track.current!;
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      const select = gsap.utils.selector(root);
      const racket = select("[data-swing] svg");
      const ball = select("[data-ball]");
      gsap.from(select("h1"), { yPercent: 30, opacity: 0, duration: .95, ease: "power3.out" });
      gsap.from(racket, { rotationY: 78, rotation: 24, yPercent: 48, duration: 1.3, ease: "power3.out" });
      gsap.from(ball, { xPercent: 240, yPercent: -340, rotation: 210, duration: 1.25, ease: "power2.out" });

      // Keep the entrance and scroll transforms on separate layers.
      const serve = gsap.timeline({ paused: true })
        .to(select("[data-swing]"), { rotation: -17, rotationY: 35, duration: .35 }, 0)
        .to(select("[data-flight]"), { xPercent: -115, yPercent: -48, rotation: -88, duration: .45, ease: "power1.in" }, 0)
        .to(select("[data-swing]"), { rotation: 24, rotationY: -35, duration: .36, ease: "power2.inOut" }, .35)
        .to(select("[data-flight]"), { xPercent: 120, yPercent: -130, rotation: 230, scale: 5, duration: .46, ease: "power2.in" }, .45)
        .to(select("[data-art]"), { opacity: 0, duration: .22 }, .69)
        .to(select("h1"), { scale: 1.22, opacity: 0, duration: .42 }, .28)
        .to(select("[data-caption]"), { autoAlpha: 0, duration: .25 }, .43)
        .to(select("[data-scene]"), { opacity: 1, duration: .33 }, .64)
        .fromTo(select("[data-camera]"), { scale: 3.6, rotationX: 33, rotationZ: 22 },
          { scale: 1, rotationX: 0, rotationZ: 0, duration: 1.18, ease: "power2.out" }, .64)
        .to(select("[data-progress]"), { scaleX: 1, duration: 2.45, ease: "none" }, 0);
      const chapter = select("[data-chapter]")[0];
      const update = () => {
        const range = root.offsetHeight - root.firstElementChild!.clientHeight;
        const progress = gsap.utils.clamp(0,1,-root.getBoundingClientRect().top / range);
        chapter.textContent = progress < .34 ? padelHero.firstChapter : padelHero.secondChapter;
        gsap.to(serve, { progress, duration: .18, overwrite: true });
      };
      update();
      window.addEventListener("scroll",update,{passive:true});
      window.addEventListener("resize",update);
      return () => {
        window.removeEventListener("scroll",update);
        window.removeEventListener("resize",update);
        gsap.killTweensOf(serve);
        chapter.textContent = padelHero.firstChapter;
      };
    });
    return () => media.revert();
  }, []);

  return (
    <section ref={track} className={styles.track} aria-label={padelHero.brand}>
      <div className={styles.stage}>
        <Court />
        <h1>{padelHero.wordmark}</h1>
        <div data-art="" className={styles.art} aria-hidden="true">
          <div data-swing="" className={styles.swing}><Racket /></div>
          <div data-flight="" className={styles.flight}>
            <svg data-ball="" viewBox="0 0 100 100">
              <defs>
                <radialGradient id="felt" cx=".7" cy=".68" r=".76">
                  <stop stopColor="#ffffb6"/><stop offset=".56" stopColor="#e6ec41"/>
                  <stop offset=".89" stopColor="#9b9e23"/><stop offset="1" stopColor="#515417"/>
                </radialGradient>
                <filter id="nap"><feTurbulence baseFrequency=".8" numOctaves="3" result="noise"/>
                  <feComposite in="noise" in2="SourceGraphic" operator="in"/></filter>
              </defs>
              <circle cx="50" cy="50" r="49" fill="url(#felt)"/>
              <path d="M28 7C15 48 62 73 98 46M3 60Q37 71 42 98" stroke="#f7f6cf" opacity=".72" strokeWidth="3.2" fill="none"/>
              <circle cx="50" cy="50" r="49" filter="url(#nap)" opacity=".32"/>
            </svg>
          </div>
        </div>
        <div data-caption="" className={styles.caption}>
          <small>{padelHero.eyebrow}</small>
          <p>{padelHero.tagline}</p>
          <Link href={ROUTES.turfBooking}>{padelHero.book}</Link>
          <Link href={ROUTES.recentMatches}>{padelHero.find}</Link>
        </div>
        <div className={styles.rail}>
          <i data-progress="" />
          <span data-chapter="">{padelHero.firstServe}</span>
          <span>{padelHero.scroll}</span>
          <a href="#introduction">{padelHero.skip}</a>
        </div>
      </div>
    </section>
  );
}

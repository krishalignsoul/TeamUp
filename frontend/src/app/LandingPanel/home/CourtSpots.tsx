"use client";

import { aerialSize, courts } from "./courtGeometry";
import { useRef, useState } from "react";
import styles from "./CourtSpots.module.css";
import { courtLabels, courtMatches } from "@/content/LandingPanel/Home/hero";

const matches = courtMatches.map((match) => ({
  ...match,
  ...courts[match.courtId],
}));

export default function CourtSpots({ visible }: { visible: boolean }) {
  const [selected, select] = useState<number | null>(null);
  const [pending, setPending] = useState<string[]>([]);
  const markers = useRef<(HTMLButtonElement | null)[]>([]);
  const match = !visible || selected === null ? null : matches[selected];
  const requested = match && pending.includes(match.courtId);

  function dismiss() {
    if (selected !== null) markers.current[selected]?.focus();
    select(null);
  }

  if (!visible) return null;

  return (
    <div className={styles.layer} onKeyDown={event => {
      if (event.key === "Escape") dismiss();
    }}>
      <div className={styles.map}>
        <svg viewBox={`0 0 ${aerialSize.width} ${aerialSize.height}`} preserveAspectRatio="none" aria-hidden="true">
          {match && (
            <g key={match.courtId}>
              <polygon points={match.outline} vectorEffect="non-scaling-stroke" />
              <polyline points={`${match.x * aerialSize.width},${match.y * aerialSize.height} ${match.x * aerialSize.width},${match.courtId === "football" ? 670 : 527} 1153,574`}
                vectorEffect="non-scaling-stroke" />
            </g>
          )}
        </svg>
        {matches.map((item, index) => (
          <button key={item.courtId} type="button"
            ref={node => { markers.current[index] = node; }}
            className={styles.marker} data-court={item.courtId}
            style={{ left: item.x * 100 + "%", top: item.y * 100 + "%", animationDelay: [0, 0.54, 0.78, 1.02][index] + "s" }}
            aria-expanded={selected === index}
            onClick={() => select(selected === index ? null : index)}>
            <span>{item.sport} &nbsp;·&nbsp; {item.spots} {item.spots === 1 ? courtLabels.spot : courtLabels.spots}</span>
          </button>
        ))}
      </div>
      {match && (
        <section key={match.courtId} className={styles.card} aria-label={match.title}>
          <button type="button" className={styles.close} onClick={dismiss} aria-label={courtLabels.close}>×</button>
          <small>{courtLabels.tonight} {match.time}</small>
          <h3>{match.title}</h3>
          <p>{match.court} &nbsp; · &nbsp; {match.capacity - match.spots} {courtLabels.of} {match.capacity} {courtLabels.players}{match.price} {courtLabels.each}</p>
          <div aria-live="polite">
            <button type="button" disabled={!!requested} className={styles.request}
              onClick={() => setPending(previous => [...previous, match.courtId])}>
              {requested ? courtLabels.pending : match.spots === 1 ? courtLabels.lastSpot : courtLabels.request}
            </button>
          </div>
          <div className={styles.note}>{courtLabels.preview}</div>
        </section>
      )}
    </div>
  );
}

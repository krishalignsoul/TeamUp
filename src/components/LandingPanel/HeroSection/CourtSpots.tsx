import { aerialSize, courts } from "./courtGeometry";
import { useRef, useState } from "react";
import styles from "./CourtSpots.module.css";

const matches = [
  { sport: "Padel", title: "Padel doubles", court: "Blue court", time: "7:30 PM", price: 250, spots: 1, capacity: 4,
    ...courts.padel },
  { sport: "Cricket", title: "Box cricket", court: "Green turf", time: "8:00 PM", price: 200, spots: 3, capacity: 10,
    ...courts.cricket },
  { sport: "Tennis", title: "Tennis doubles", court: "Orange court", time: "8:30 PM", price: 300, spots: 2, capacity: 4,
    ...courts.tennis },
  { sport: "Football", title: "5-a-side football", court: "Football turf", time: "9:00 PM", price: 200, spots: 1, capacity: 10,
    ...courts.football },
];

export default function CourtSpots({ visible }: { visible: boolean }) {
  const [selected, select] = useState<number | null>(null);
  const [pending, setPending] = useState<string[]>([]);
  const markers = useRef<(HTMLButtonElement | null)[]>([]);
  const match = !visible || selected === null ? null : matches[selected];
  const requested = match && pending.includes(match.sport);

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
            <g key={match.sport}>
              <polygon points={match.outline} vectorEffect="non-scaling-stroke" />
              <polyline points={`${match.x * aerialSize.width},${match.y * aerialSize.height} ${match.x * aerialSize.width},${match.sport === "Football" ? 670 : 527} 1153,574`}
                vectorEffect="non-scaling-stroke" />
            </g>
          )}
        </svg>
        {matches.map((item, index) => (
          <button key={item.sport} type="button"
            ref={node => { markers.current[index] = node; }}
            className={styles.marker} data-sport={item.sport}
            style={{ left: item.x * 100 + "%", top: item.y * 100 + "%", animationDelay: [0, 0.54, 0.78, 1.02][index] + "s" }}
            aria-expanded={selected === index}
            onClick={() => select(selected === index ? null : index)}>
            <span>{item.sport} &nbsp;·&nbsp; {item.spots} {item.spots === 1 ? "spot" : "spots"}</span>
          </button>
        ))}
      </div>
      {match && (
        <section key={match.sport} className={styles.card} aria-label={match.title}>
          <button type="button" className={styles.close} onClick={dismiss} aria-label="Close match details">×</button>
          <small>Tonight &nbsp; / &nbsp; {match.time}</small>
          <h3>{match.title}</h3>
          <p>{match.court} &nbsp; · &nbsp; {match.capacity - match.spots} of {match.capacity} players &nbsp; · &nbsp; ₹{match.price} each</p>
          <div aria-live="polite">
            <button type="button" disabled={!!requested} className={styles.request}
              onClick={() => setPending(previous => [...previous, match.sport])}>
              {requested ? "✓  Awaiting host approval" : match.spots === 1 ? "Request last spot ↗" : "Request a spot ↗"}
            </button>
          </div>
          <div className={styles.note}>Preview only · No request is sent</div>
        </section>
      )}
    </div>
  );
}

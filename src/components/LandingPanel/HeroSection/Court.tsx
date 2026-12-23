import styles from "../Section/Home/PadelHero.module.css";

export default function Court() {
  return (
    <div className={styles.scene} data-scene="" aria-hidden="true">
      <div className={styles.camera} data-camera="">
        <div className={styles.court}>
          <div className={styles.lines} />
          <div className={styles.net} />
          {[0, 1].map(side => (
            <div key={side} className={styles.ends} style={{ transform: "rotateZ(" + side * 180 + "deg)" }}>
              <div className={styles.glass} />
              <div className={styles.fence} />
              <div className={styles.light} />
              <div className={styles.light} style={{ left: "78%" }} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}


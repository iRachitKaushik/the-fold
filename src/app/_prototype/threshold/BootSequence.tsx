"use client";

import { useEffect, useState } from "react";
import styles from "./prototype.module.css";

export default function BootSequence({
  ready,
}: {
  ready: boolean;
}) {
  const [done, setDone] = useState(false);

  useEffect(() => {
    const deadline = window.setTimeout(
      () => setDone(true),
      2400
    );

    return () => window.clearTimeout(deadline);
  }, []);

  useEffect(() => {
    if (!ready) return;

    const reveal = window.setTimeout(
      () => setDone(true),
      420
    );

    return () => window.clearTimeout(reveal);
  }, [ready]);

  return (
    <div
      className={styles.boot}
      data-done={done}
      data-testid="fold-boot"
      aria-hidden="true"
    >
      <div className={styles.bootTop}>
        RK / THE FOLD
      </div>

      <div className={styles.bootCenter}>
        <svg
          className={styles.bootSymbol}
          viewBox="0 0 100 100"
          fill="none"
        >
          {Array.from({ length: 12 }, (_, i) => (
            <rect
              key={i}
              x="22"
              y="22"
              width="56"
              height="56"
              stroke="currentColor"
              strokeWidth="0.6"
              opacity={0.3 + i * 0.055}
              transform={
                `translate(50 50) ` +
                `rotate(${i * 13}) ` +
                `scale(${Math.pow(0.93, i)}) ` +
                `translate(-50 -50)`
              }
            />
          ))}
        </svg>

        <div className={styles.bootWordmark}>
          THE FOLD.
        </div>

        <div className={styles.bootTrack}>
          <span />
        </div>

        <div className={styles.bootStatus}>
          {ready
            ? "SYSTEM ONLINE"
            : "INITIALIZING GEOMETRY"}
        </div>
      </div>

      <div className={styles.bootBottom}>
        INTELLIGENCE IN MOTION
      </div>
    </div>
  );
}

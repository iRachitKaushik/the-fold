import Link from "next/link";
import GyrosLab from "./GyrosLab";
import { generateEventHorizon } from "./eventHorizon";
import styles from "./gyros.module.css";

function StaticHorizon() {
  const data = generateEventHorizon(3200);

  return (
    <svg
      viewBox="0 0 500 500"
      className={styles.fallback}
      aria-hidden="true"
    >
      {Array.from(
        { length: data.seeds.length },
        (_, i) => {
          const x = data.positions[i * 3];
          const y = data.positions[i * 3 + 1];
          const z = data.positions[i * 3 + 2];

          const perspective = 6.4 / (6.4 - z);

          return (
            <circle
              key={i}
              cx={(250 + x * 100 * perspective).toFixed(3)}
              cy={(250 - y * 100 * perspective).toFixed(3)}
              r={(0.5 + data.seeds[i] * 0.5).toFixed(3)}
              fill="#E0E6EF"
              opacity={(0.45 + z * 0.19).toFixed(3)}
            />
          );
        }
      )}
    </svg>
  );
}

export default function GyrosPage() {
  return (
    <div
      className={styles.scrollTrack}
      data-gyros-track
    >
      <main
        className={styles.page}
        data-gyros-screen
      >
      <header className={styles.header}>
        <span>THE FOLD / RESEARCH</span>
        <Link href="/">RETURN ↗</Link>
      </header>

      <div className={styles.heading}>
        <h1>HORIZON.</h1>
        <p>BEYOND THE VISIBLE</p>
      </div>

      <GyrosLab fallback={<StaticHorizon />} />
    </main>
    </div>
  );
}

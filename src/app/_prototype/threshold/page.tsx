"use client";

import dynamic from "next/dynamic";
import Link from "next/link";

import {
  Component,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";

import styles from "./prototype.module.css";
import BootSequence from "./BootSequence";


function StaticArt() {
  return (
    <svg
      viewBox="0 0 500 500"
      className={styles.staticArt}
      aria-hidden="true"
    >
      <g transform="rotate(0 250 250)">
        {Array.from({ length: 34 }, (_, i) => {
          const t = (i + 0.5) / 34;
          const a = t * Math.PI * 5.5;
          const x = Math.cos(a) * 68;
          const y = 50 + t * 400;

          return (
            <line
              key={i}
              x1={(250 - x).toFixed(4)}
              y1={y}
              x2={(250 + x).toFixed(4)}
              y2={y}
              stroke="#747A82"
              strokeWidth="1.5"
              strokeDasharray="1 3"
              strokeLinecap="round"
            />
          );
        })}

        {[0, 1].map(strand =>
          Array.from({ length: 650 }, (_, i) => {
            const t = i / 649;
            const a = t * Math.PI * 5.5
              + strand * Math.PI;

            return (
              <circle
                key={`${strand}-${i}`}
                cx={(250 + Math.cos(a) * 68).toFixed(4)}
                cy={50 + t * 400}
                r={0.8 + (i % 3) * 0.3}
                fill="#F5F7FA"
                opacity={(0.4 + (Math.sin(a) + 1) * 0.3).toFixed(4)}
              />
            );
          })
        )}
      </g>
    </svg>
  );
}

const LivingFold = dynamic(
  () => import("./Genesis"),
  {
    ssr: false,
    loading: () => <StaticArt />,
  },
);

class GraphicsBoundary extends Component<
  { children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    return this.state.failed
      ? <StaticArt />
      : this.props.children;
  }
}

const motionQuery =
  "(prefers-reduced-motion: reduce)";

function subscribe(callback: () => void) {
  const media = window.matchMedia(motionQuery);

  media.addEventListener("change", callback);

  return () =>
    media.removeEventListener("change", callback);
}

function getSnapshot() {
  return window.matchMedia(motionQuery).matches;
}

function getServerSnapshot() {
  return true;
}

export default function ThresholdPrototype() {
  const [paused, setPaused] = useState(false);
  const [graphicsReady, setGraphicsReady] = useState(false);

  const reducedMotion = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot,
  );

  return (
    <>
    <div
      className={styles.scrollStage}
      data-genesis-stage
    >
      <main className={styles.page}>
      <BootSequence ready={graphicsReady} />
      <header className={styles.header}>
        <span>RK / THE FOLD</span>
        <Link href="/">RETURN TO HOME ↗</Link>
      </header>

      <div className={styles.chapter}>
        01 — THRESHOLD
      </div>

      <div className={styles.art} aria-hidden="true">
        {reducedMotion ? (
          <StaticArt />
        ) : (
          <GraphicsBoundary>
            <LivingFold
              paused={paused}
              onReady={() => setGraphicsReady(true)}
              fallback={<StaticArt />}
            />
          </GraphicsBoundary>
        )}
      </div>

      <section className={styles.identity}>
        <h1>
          <span>Rachit</span>
          <span>Kaushik.</span>
        </h1>

        <p>Independent Builder.</p>
      </section>

      <div className={styles.annotation}>
        NEURAL / 005
        <br />
        NEURAL INTELLIGENCE
      </div>

      <footer className={styles.footer}>
        <span>INTELLIGENCE IN MOTION</span>

        {!reducedMotion && (
          <button
            type="button"
            onClick={() => setPaused((v) => !v)}
          >
            {paused ? "RESUME MOTION" : "PAUSE MOTION"}
          </button>
        )}
      </footer>
    </main>
    </div>

    <section className={styles.nextChapter}>
      <span>02 / COGNITION</span>

      <h2>
        Intelligence<br />
        in Motion.
      </h2>

      <p>
        Exploring intelligence, engineering
        and the art of building.
      </p>
    </section>
    </>
  );
}

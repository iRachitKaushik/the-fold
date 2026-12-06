"use client";

import dynamic from "next/dynamic";

import {
  Component,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";

import styles from "./gyros.module.css";

const GyrosScene = dynamic(
  () => import("./GyrosScene"),
  { ssr: false }
);

class GraphicsBoundary extends Component<
  {
    children: ReactNode;
    fallback: ReactNode;
  },
  { failed: boolean }
> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    return this.state.failed
      ? this.props.fallback
      : this.props.children;
  }
}

const query = "(prefers-reduced-motion: reduce)";

function subscribe(callback: () => void) {
  const media = window.matchMedia(query);

  media.addEventListener("change", callback);

  return () =>
    media.removeEventListener("change", callback);
}

function snapshot() {
  return window.matchMedia(query).matches;
}

function serverSnapshot() {
  return true;
}

export default function GyrosLab({
  fallback,
}: {
  fallback: ReactNode;
}) {
  const [paused, setPaused] = useState(false);

  const reduced = useSyncExternalStore(
    subscribe,
    snapshot,
    serverSnapshot
  );

  return (
    <>
      <div className={styles.stage} aria-hidden="true">
        {reduced ? fallback : (
          <GraphicsBoundary fallback={fallback}>
            <GyrosScene
              paused={paused}
              fallback={fallback}
            />
          </GraphicsBoundary>
        )}
      </div>

      <footer className={styles.footer}>
        <span>SCROLL / HORIZON → PULSAR → CHAOS</span>

        {!reduced && (
          <button
            type="button"
            onClick={() => setPaused(v => !v)}
          >
            {paused ? "RESUME MOTION" : "PAUSE MOTION"}
          </button>
        )}
      </footer>
    </>
  );
}

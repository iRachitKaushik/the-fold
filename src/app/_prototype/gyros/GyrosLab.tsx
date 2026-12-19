"use client";

import useRenderActivity from "@/components/motion/useRenderActivity";

import dynamic from "next/dynamic";

import {
  Component,
  useCallback,
  useEffect,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";

import usePortfolioScrollReset from "./usePortfolioScrollReset";
import styles from "./gyros.module.css";
import boot from "./initialization.module.css";

const GyrosScene = dynamic(
  () => import("./GyrosScene"),
  { ssr: false }
);

class GraphicsBoundary extends Component<
  {
    children: ReactNode;
    fallback: ReactNode;
    onFailure: () => void;
  },
  { failed: boolean }
> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch() {
    this.props.onFailure();
  }

  render() {
    return this.state.failed
      ? this.props.fallback
      : this.props.children;
  }
}

// Canvas creation precedes the first visible frame. Keep the fallback until onReady.
const onContextReady = () => undefined;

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
  usePortfolioScrollReset();

  const { ref: stageRef, active: renderActive } =
    useRenderActivity();

  const [paused, setPaused] = useState(false);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);

  const reduced = useSyncExternalStore(
    subscribe,
    snapshot,
    serverSnapshot
  );

  const onReady = useCallback(() => {
    setReady(true);
  }, []);

  const onFailure = useCallback(() => {
    setFailed(true);
  }, []);

  useEffect(() => {
    if (reduced || ready || failed) return;

    const deadline = window.setTimeout(
      onFailure,
      6500
    );

    return () => {
      window.clearTimeout(deadline);
    };
  }, [reduced, ready, failed, onFailure]);

  return (
    <>
      <div
        ref={stageRef}
        data-render-state={
          reduced || failed
            ? "fallback"
            : !ready
              ? "initializing"
              : paused
                ? "paused"
                : renderActive
                  ? "active"
                  : "suspended"
        }
        className={`${styles.stage} ${boot.stage}`}
        aria-hidden="true"
      >
        {reduced || failed ? fallback : (
          <GraphicsBoundary
            fallback={fallback}
            onFailure={onFailure}
          >
            <GyrosScene
              paused={paused || (ready && !renderActive)}
              fallback={fallback}
              onReady={onReady}
              onContextReady={onContextReady}
            />
          </GraphicsBoundary>
        )}

        {!ready && !failed && !reduced && (
          <div className={boot.pendingFallback}>
            {fallback}
          </div>
        )}
      </div>

      <footer className={styles.footer}>
        <span>
          SCROLL TO EXPLORE ↓
        </span>

        {!reduced && !failed && ready && (
          <button
            type="button"
            onClick={() => setPaused(v => !v)}
          >
            {paused
              ? "RESUME MOTION"
              : "PAUSE MOTION"}
          </button>
        )}
      </footer>
    </>
  );
}

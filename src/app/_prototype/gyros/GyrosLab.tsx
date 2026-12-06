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

import Initialization from "./Initialization";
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
  const [contextReady, setContextReady] = useState(false);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [skipped, setSkipped] = useState(false);

  const reduced = useSyncExternalStore(
    subscribe,
    snapshot,
    serverSnapshot
  );

  const onContextReady = useCallback(() => {
    setContextReady(true);
  }, []);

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

  const target = ready || failed
    ? 100
    : contextReady
      ? 65
      : 20;

  const skip = useCallback(() => {
    setSkipped(true);

    requestAnimationFrame(() => {
      document
        .querySelector<HTMLElement>(
          "[data-gyros-screen] h1"
        )
        ?.focus();
    });
  }, []);

  return (
    <>
      <Initialization
        target={target}
        reduced={reduced}
        skipped={skipped}
        failed={failed}
        onSkip={skip}
      />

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

        {skipped && !ready && !failed && !reduced && (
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

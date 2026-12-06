"use client";

import {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";

import { createPortal } from "react-dom";
import styles from "./initialization.module.css";

function subscribe() {
  return () => {};
}

function clientSnapshot() {
  return true;
}

function serverSnapshot() {
  return false;
}

type InitializationProps = {
  target: number;
  reduced: boolean;
  skipped: boolean;
  failed: boolean;
  onSkip: () => void;
};

export default function Initialization({
  target,
  reduced,
  skipped,
  failed,
  onSkip,
}: InitializationProps) {
  const mounted = useSyncExternalStore(
    subscribe,
    clientSnapshot,
    serverSnapshot
  );

  const [progress, setProgress] = useState(0);
  const current = useRef(0);

  useEffect(() => {
    if (reduced || skipped) return;

    const from = current.current;
    const to = Math.max(from, target);

    if (from === to) return;

    const start = performance.now();

    const duration = Math.max(
      80,
      (to - from) * 36
    );

    let frame = 0;

    function tick(now: number) {
      const t = Math.min(
        1,
        (now - start) / duration
      );

      const ease = t;

      const value = Math.floor(
        from + (to - from) * ease
      );

      current.current = value;
      setProgress(value);

      if (t < 1) {
        frame = requestAnimationFrame(tick);
      }
    }

    frame = requestAnimationFrame(tick);

    return () => cancelAnimationFrame(frame);
  }, [target, reduced, skipped]);

  const done = skipped || progress === 100;

  const content = (
    <div
      className={styles.boot}
      data-done={done}
      data-testid="fold-initialization"
      aria-hidden={done}
    >
      <div className={styles.top}>
        <span>RACHIT KAUSHIK - INDEPENDENT BUILDER</span>
        
      </div>

      <div className={styles.center}>
        

        <div
          className={styles.counter}
          aria-hidden="true"
        >
          {String(progress).padStart(3, "0")}
        </div>

        <span className={styles.total}>
          / 100
        </span>
      </div>

      <div className={styles.bottom}>
        <div
          className={styles.track}
          role="progressbar"
          aria-label="Portfolio loading"
          aria-valuetext={
            failed
              ? "Static preview available"
              : `${progress} of 100`
          }
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={progress}
        >
          <span
            style={{ width: `${progress}%` }}
          />
        </div>

        <div className={styles.metadata}>
          

          <button
            type="button"
            disabled={done}
            onClick={onSkip}
          >
            SKIP ↗
          </button>
        </div>
      </div>
    </div>
  );

  return mounted
    ? createPortal(content, document.body)
    : content;

}

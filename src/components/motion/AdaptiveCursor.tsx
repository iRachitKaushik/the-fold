"use client";

import { useEffect, useRef } from "react";
import styles from "./adaptive-cursor.module.css";

export default function AdaptiveCursor() {
  const cursor = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = cursor.current;

    if (!element) return;

    const media = window.matchMedia(
      "(pointer: fine) and (hover: hover) and (prefers-reduced-motion: no-preference)"
    );

    let frame = 0;
    let visible = false;

    let x = 0;
    let y = 0;
    let targetX = 0;
    let targetY = 0;

    function render() {
      frame = 0;

      x += (targetX - x) * 0.22;
      y += (targetY - y) * 0.22;

      element!.style.transform =
        `translate3d(${x}px, ${y}px, 0)`;

      if (
        Math.abs(targetX - x) +
        Math.abs(targetY - y) > 0.15
      ) {
        frame = requestAnimationFrame(render);
      }
    }

    function hide() {
      visible = false;

      element!.dataset.visible = "false";

      cancelAnimationFrame(frame);
      frame = 0;
    }

    function move(event: PointerEvent) {
      if (
        !media.matches ||
        event.pointerType !== "mouse"
      ) {
        hide();
        return;
      }

      const target = event.target;

      if (!(target instanceof Element)) return;

      // Preserve the original hero interaction.
      if (
        target.closest("[data-gyros-screen]") ||
        target.closest("dialog") ||
        target.closest("input, textarea, select") ||
        target.closest('[contenteditable="true"]')
      ) {
        hide();
        return;
      }

      const interactive = target.closest(
        "a, button, [data-cursor]"
      );

      let mode = "default";

      if (interactive) {
        mode =
          interactive.getAttribute("data-cursor") ||
          (interactive.matches("a")
            ? "link"
            : "action");

        if (
          interactive.hasAttribute("aria-expanded")
        ) {
          mode = "expand";
        }
      }

      element!.dataset.mode = mode;

      targetX = event.clientX;
      targetY = event.clientY;

      if (!visible) {
        x = targetX;
        y = targetY;

        element!.style.transform =
          `translate3d(${x}px, ${y}px, 0)`;

        visible = true;
        element!.dataset.visible = "true";
      }

      if (!frame) {
        frame = requestAnimationFrame(render);
      }
    }

    function press() {
      element!.dataset.pressed = "true";
    }

    function release() {
      element!.dataset.pressed = "false";
    }

    window.addEventListener("pointermove", move, {
      passive: true,
    });

    document.documentElement.addEventListener(
      "pointerleave", hide
    );

    window.addEventListener("pointerdown", press);
    window.addEventListener("pointerup", release);
    window.addEventListener("pointercancel", release);
    window.addEventListener("blur", hide);
    media.addEventListener("change", hide);

    return () => {
      cancelAnimationFrame(frame);

      window.removeEventListener("pointermove", move);

      document.documentElement.removeEventListener(
        "pointerleave", hide
      );

      window.removeEventListener("pointerdown", press);
      window.removeEventListener("pointerup", release);
      window.removeEventListener("pointercancel", release);
      window.removeEventListener("blur", hide);
      media.removeEventListener("change", hide);
    };
  }, []);

  return (
    <div
      ref={cursor}
      className={styles.cursor}
      data-visible="false"
      data-mode="default"
      data-pressed="false"
      aria-hidden="true"
    >
      <div className={styles.ring}>
        <span className={styles.view}>VIEW</span>
        <span className={styles.link}>↗</span>
        <span className={styles.expand}>+</span>
      </div>
    </div>
  );
}

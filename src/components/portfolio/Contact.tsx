"use client";

import { scrollToSection } from "@/components/motion/SmoothScroll";

import { useEffect, useRef } from "react";

import ScrollReveal from "@/components/motion/ScrollReveal";
import IndiaClock from "@/app/_prototype/gyros/IndiaClock";
import { contact } from "@/content/portfolioContact";
import styles from "./contact.module.css";

const links = [
  {
    title: "Email",
    href: `mailto:${contact.email}`,
    external: false,
  },
  {
    title: "GitHub",
    href: contact.github,
    external: true,
  },
  {
    title: "LinkedIn",
    href: contact.linkedin,
    external: true,
  },
].filter(link => link.href);

export default function Contact() {
  usePortfolioMotion();
  const savedScroll = useRef<number | null>(null);

  function rememberEmailPosition() {
    savedScroll.current = window.scrollY;
  }

  useEffect(() => {
    let timers: number[] = [];

    function cancelTimers() {
      timers.forEach(timer => clearTimeout(timer));
      timers = [];
    }

    function restorePosition() {
      if (
        savedScroll.current === null ||
        document.visibilityState === "hidden"
      ) return;

      cancelTimers();

      // Restore after browser focus and layout updates.
      timers = [0, 50, 150, 350, 700, 1200].map(
        delay => window.setTimeout(() => {
          if (
            savedScroll.current === null ||
            document.visibilityState === "hidden"
          ) return;

          window.scrollTo({
            top: savedScroll.current,
            left: 0,
            behavior: "instant",
          });

          if (delay === 1200) {
            savedScroll.current = null;
          }
        }, delay)
      );
    }

    function clearPosition() {
      savedScroll.current = null;
      cancelTimers();
    }

    window.addEventListener("focus", restorePosition);
    window.addEventListener("pageshow", restorePosition);

    document.addEventListener(
      "visibilitychange",
      restorePosition
    );

    window.addEventListener("wheel", clearPosition);
    window.addEventListener("touchstart", clearPosition);
    window.addEventListener("keydown", clearPosition);

    return () => {
      cancelTimers();

      window.removeEventListener("focus", restorePosition);
      window.removeEventListener("pageshow", restorePosition);

      document.removeEventListener(
        "visibilitychange",
        restorePosition
      );

      window.removeEventListener("wheel", clearPosition);
      window.removeEventListener("touchstart", clearPosition);
      window.removeEventListener("keydown", clearPosition);
    };
  }, []);

  function backToTop() {
    savedScroll.current = null;
    scrollToSection(0);
  }

  return (
    <ScrollReveal>
      <section
        id="contact"
        className={styles.section}
        aria-labelledby="contact-title"
      >
        <div
          className={styles.index} data-reveal-index
          data-reveal="text"
        >
          <span>05 / CONTACT</span>
          <IndiaClock />
        </div>

        <div className={styles.statement}>
          <Signature />
          <p data-reveal="text">
            OPEN TO IDEAS AND OPPORTUNITIES
          </p>

          <h2
            id="contact-title"
           data-reveal-title>
<span data-title-line="normal"><span data-title-inner>Let&apos;s build</span></span>
<span data-title-line="muted"><span data-title-inner>something meaningful.</span></span>
</h2>
        </div>

        <div className={styles.links}>
          {links.map(link => (
            <a
              key={link.title}
              href={link.href}
              onClick={
                link.title === "Email"
                  ? rememberEmailPosition
                  : undefined
              }
              target={
                link.external ? "_blank" : undefined
              }
              rel={
                link.external
                  ? "noopener noreferrer"
                  : undefined
              }
              className={styles.link}
              data-reveal="text"
            >
              <span>{link.title}</span>
              <span aria-hidden="true">↗</span>
            </a>
          ))}
        </div>

        <footer className={styles.footer}>
          <div>
            <p>© 2026 RACHIT KAUSHIK</p>
            <span>Independent Builder</span>
          </div>

          <button
            type="button"
            onClick={backToTop}
          >
            BACK TO TOP ↑
          </button>
        </footer>
      </section>
    </ScrollReveal>
  );
}

// Short, scroll-driven bridge between the existing hero and the rating plot.
function usePortfolioMotion() {
  useEffect(() => {
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    if (motion.matches) return;
    const fine = matchMedia("(pointer: fine)");
    const hero = document.querySelector<HTMLElement>("[data-gyros-screen]");
    const coding = document.getElementById("coding");
    const graph = coding?.querySelector("svg");
    const mark = document.querySelector<SVGSVGElement>("[data-rk-mark]");
    if (!hero || !coding || !graph || !mark) return;

    const stage = document.querySelector("[data-render-state]");
    const layer = document.createElement("canvas");
    layer.setAttribute("aria-hidden", "true");
    layer.style.cssText = "position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:5;display:none";
    const ctx = layer.getContext("2d");
    if (!ctx) return;

    let frame = 0;
    const headings = Array.from(document.querySelectorAll<HTMLElement>("section h2"));
    const dots = Array.from(mark.querySelectorAll("circle"));
    const clamp = (x: number) => Math.min(1, Math.max(0, x));
    const disabled = () => motion.matches || stage?.getAttribute("data-render-state") === "paused";

    function paint() {
      frame = 0;
      if (!coding || !graph || !ctx || !mark || !hero) return;
      const width = innerWidth, height = innerHeight;
      const stop = disabled();
      const y = coding.getBoundingClientRect().top;
      const t = clamp((height * 1.2 - y) / (height * 1.14));
      const show = !stop && t > 0 && t < 1 && width >= 760;
      if (show && !layer.isConnected) document.body.appendChild(layer);
      if (!show && layer.isConnected) layer.remove();
      layer.style.display = show ? "block" : "none";
      hero.style.opacity = show ? String(1 - t) : "";
      if (show) {
        if (layer.width !== width || layer.height !== height) {
          layer.width = width;
          layer.height = height;
        }
        ctx.clearRect(0, 0, width, height);
        const rect = graph.getBoundingClientRect();
        const origin = hero.getBoundingClientRect();
        const line = graph.querySelector("polyline");
        const length = line?.getTotalLength() ?? 0;
        const p = t * t * (3 - 2 * t);
        ctx.fillStyle = "#d8e6ff";
        for (let i = 0; i < 420; i++) {
          const u = i / 420;
          const a = i * 2.39996 + t * 2.5;
          const r = Math.min(width, height) * (.12 + .18 * u);
          const x = origin.left + origin.width / 2 + r * Math.cos(a);
          const y0 = origin.top + origin.height * .56 + r * (.28 * Math.sin(a) + .16 * Math.cos(a));
          const point = line?.getPointAtLength(length * u);
          const endX = rect.left + rect.width * ((point?.x ?? 200) / 400);
          const endY = rect.top + rect.height * ((point?.y ?? 50) / 100);
          ctx.globalAlpha = Math.sin(Math.PI * t) * (.23 + .62 * u);
          ctx.fillRect(x + (endX - x) * p, y0 + (endY - y0) * p + Math.sin(a) * 28 * Math.sin(t * Math.PI), 1.6, 1.6);
        }
      }
      const top = mark.getBoundingClientRect().top;
      if (top < height + 100 || stop) {
        const distance = stop ? 0 : 1 - clamp((height - top - 14) / Math.min(135, height * .2));
        dots.forEach((dot, i) => {
          dot.style.translate = (Math.cos(i * 7) * distance * 52) + "px " +
            (Math.sin(i * 5) * distance * 35) + "px";
        });
      }
      if (stop) headings.forEach(h => { h.style.translate = ""; });
    }

    function schedule() {
      if (!frame) frame = requestAnimationFrame(paint);
    }
    function attract(event: PointerEvent) {
      if (!fine.matches || disabled()) return;
      const title = event.currentTarget as HTMLElement;
      const rect = title.getBoundingClientRect();
      title.style.translate = ((event.clientX - rect.left) / rect.width - 0.5) * 9 +
        "px " + ((event.clientY - rect.top) / rect.height - 0.5) * 6 + "px";
    }
    function release(event: PointerEvent) {
      (event.currentTarget as HTMLElement).style.translate = "";
    }
    const observer = new MutationObserver(schedule);
    if (stage) observer.observe(stage, { attributes: true, attributeFilter: ["data-render-state"] });
    headings.forEach(h => {
      h.addEventListener("pointermove", attract);
      h.addEventListener("pointerleave", release);
    });
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    motion.addEventListener("change", schedule);
    schedule();
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      layer.remove();
      hero.style.opacity = "";
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      motion.removeEventListener("change", schedule);
      headings.forEach(h => {
        h.style.translate = "";
        h.removeEventListener("pointermove", attract);
        h.removeEventListener("pointerleave", release);
      });
    };
  }, []);
}

function Signature() {
  const strokes = [
    [8, 8, 8, 50], [8, 8, 33, 8], [33, 8, 42, 16],
    [42, 16, 42, 23], [42, 23, 34, 30], [34, 30, 8, 30],
    [23, 30, 44, 50], [61, 8, 61, 50], [62, 32, 97, 8], [73, 25, 99, 50],
  ];
  return (
    <svg data-rk-mark="" aria-hidden="true" width="110" height="60" viewBox="0 0 110 60" fill="#dce5f1">
      {strokes.map(([x, y, a, b], j) => {
        const n = Math.ceil(Math.hypot(a - x, b - y) / 3.2);
        return Array.from({ length: n + 1 }, (_, i) => (
          <circle key={j + "-" + i} cx={x + (a - x) * i / n} cy={y + (b - y) * i / n} r="1.12" />
        ));
      })}
    </svg>
  );
}

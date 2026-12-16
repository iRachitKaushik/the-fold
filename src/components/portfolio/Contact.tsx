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

function Signature() {
  const strokes = [
    [8, 8, 8, 50], [8, 8, 33, 8], [33, 8, 42, 16],
    [42, 16, 42, 23], [42, 23, 34, 30], [34, 30, 8, 30],
    [23, 30, 44, 50], [61, 8, 61, 50], [62, 32, 97, 8], [73, 25, 99, 50],
  ];
  return (
    <svg data-reveal="text" aria-hidden="true" width="110" height="60" viewBox="0 0 110 60" fill="#dce5f1">
      {strokes.map(([x, y, a, b], j) => {
        const n = Math.ceil(Math.hypot(a - x, b - y) / 3.2);
        return Array.from({ length: n + 1 }, (_, i) => (
          <circle key={j + "-" + i} cx={x + (a - x) * i / n} cy={y + (b - y) * i / n} r="1.12" />
        ));
      })}
    </svg>
  );
}

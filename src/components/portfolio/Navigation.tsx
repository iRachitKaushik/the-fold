"use client";

import { scrollToSection } from "@/components/motion/SmoothScroll";

import { useEffect, useState } from "react";
import styles from "./navigation.module.css";

const sections = [
  { id: "home", label: "Home" },
  { id: "coding", label: "Coding" },
  { id: "about", label: "About" },
  { id: "work", label: "Work" },
  { id: "projects", label: "Projects" },
  { id: "learning", label: "Learning" },
  { id: "contact", label: "Contact" },
];

export default function Navigation() {
  const [active, setActive] = useState("home");
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    let frame = 0;

    function update() {
      const threshold = window.innerHeight * 0.4;
      let current = "home";

      for (const section of sections) {
        const element = document.getElementById(
          section.id
        );

        if (
          element &&
          element.getBoundingClientRect().top
            <= threshold
        ) {
          current = section.id;
        }
      }

      const atBottom =
        window.scrollY + window.innerHeight >=
        document.documentElement.scrollHeight - 4;

      setActive(atBottom ? "contact" : current);
    }

    function schedule() {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(update);
    }

    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setExpanded(false);
      }
    }

    window.addEventListener("scroll", schedule, {
      passive: true,
    });

    window.addEventListener("resize", schedule);
    window.addEventListener("keydown", onKey);

    schedule();

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  function navigate(id: string) {
    if (!document.getElementById(id)) return;

    setExpanded(false);
    scrollToSection(`#${id}`);
  }

  return (
    <nav
      className={styles.navigation}
      aria-label="Portfolio navigation"
      data-expanded={expanded}
    >
      <button
        type="button"
        className={styles.menu}
        aria-expanded={expanded}
        aria-controls="portfolio-navigation-links"
        onClick={() => setExpanded(v => !v)}
      >
        {expanded ? "CLOSE ×" : "MENU +"}
      </button>

      <div
        id="portfolio-navigation-links"
        className={styles.links}
      >
        {sections.map(section => (
          <a
            key={section.id}
            href={`#${section.id}`}
            data-active={active === section.id}
            aria-current={
              active === section.id
                ? "location"
                : undefined
            }
            onClick={event => {
              event.preventDefault();
              navigate(section.id);
            }}
          >
            {section.label}
          </a>
        ))}
      </div>
    </nav>
  );
}

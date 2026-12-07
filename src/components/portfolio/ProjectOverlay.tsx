"use client";

import { useEffect, useRef } from "react";
import { portfolioProjects } from "@/content/portfolioProjects";
import styles from "./project-overlay.module.css";

export default function ProjectOverlay({
  projectId,
  onClose,
}: {
  projectId: string;
  onClose: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const closing = useRef(false);

  const project = portfolioProjects.find(
    item => item.slug === projectId
  );

  const isPrivate = projectId === "mentrith";

  useEffect(() => {
    const element = dialog.current;
    if (!element) return;

    const scroll = window.scrollY;
    const html = document.documentElement;
    const previous = html.style.overflow;

    html.style.overflow = "hidden";

    if (!element.open) {
      element.showModal();
    }

    return () => {
      html.style.overflow = previous;

      window.scrollTo({
        top: scroll,
        behavior: "instant",
      });
    };
  }, []);

  function close() {
    const element = dialog.current;

    if (!element || closing.current) return;

    closing.current = true;

    if (
      window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches
    ) {
      element.close();
      return;
    }

    const animation = element.animate(
      [
        { opacity: 1, transform: "translateY(0)" },
        { opacity: 0, transform: "translateY(24px)" },
      ],
      {
        duration: 380,
        easing: "cubic-bezier(.22,1,.36,1)",
        fill: "forwards",
      }
    );

    animation.finished.then(
      () => element.close(),
      () => element.close()
    );
  }

  return (
    <dialog
      ref={dialog}
      className={styles.overlay}
      aria-labelledby="project-overlay-title"
      onClose={onClose}
      onCancel={event => {
        event.preventDefault();
        close();
      }}
    >
      <header className={styles.header}>
        <span>RACHIT KAUSHIK</span>

        <button type="button" onClick={close}>
          CLOSE ×
        </button>
      </header>

      {isPrivate ? (
        <div className={styles.privateProject}>
          <h2 id="project-overlay-title">
            Mentrith
          </h2>
          <p>In development</p>
        </div>
      ) : project ? (
        <>
          <section className={styles.hero}>
            <span>{project.category}</span>

            <h2 id="project-overlay-title">
              {project.name}
            </h2>

            <p>{project.tagline}</p>

            <span>{project.status}</span>

            <div className={styles.actions}>
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.liveLink}
              >
                VISIT LIVE PROJECT ↗
              </a>
            </div>
          </section>

          <div className={styles.details}>
            {[
              ["01 / OVERVIEW", project.overview],
              ["02 / PROBLEM", project.problem],
              ["03 / SOLUTION", project.solution],
              ["04 / ARCHITECTURE", project.architecture],
              ["05 / LEARNING", project.learning],
              ["06 / NEXT STEPS", project.future],
            ].map(([title, text]) => (
              <section
                key={title}
                className={styles.detail}
              >
                <h3>{title}</h3>
                <p>{text}</p>
              </section>
            ))}
          </div>

          <footer className={styles.footer}>
            <button type="button" onClick={close}>
              ← BACK TO WORK
            </button>
          </footer>
        </>
      ) : (
        <h2 id="project-overlay-title">
          Project unavailable
        </h2>
      )}
    </dialog>
  );
}

"use client";

import Image from "next/image";
import { createPortal } from "react-dom";
import {
  useEffect,
  useRef,
  useState,
  type PointerEvent,
} from "react";

import ScrollReveal from "@/components/motion/ScrollReveal";
import ProjectOverlay from "./ProjectOverlay";
import styles from "./works.module.css";

type PreviewPosition = {
  x: number;
  y: number;
};

export default function SelectedWorks() {
  const [preview, setPreview] =
    useState<PreviewPosition | null>(null);

  const [opened, setOpened] =
    useState<string | null>(null);

  const opener = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const hide = () => setPreview(null);

    window.addEventListener("scroll", hide, {
      passive: true,
    });

    window.addEventListener("blur", hide);

    return () => {
      window.removeEventListener("scroll", hide);
      window.removeEventListener("blur", hide);
    };
  }, []);

  function move(event: PointerEvent<HTMLButtonElement>) {
    if (event.pointerType !== "mouse") return;

    const width = Math.min(
      420, window.innerWidth - 24
    );

    const height = width * 0.625 + 54;

    const right = event.clientX + 26;

    const x = right + width < window.innerWidth - 12
      ? right
      : event.clientX - width - 26;

    setPreview({
      x: Math.max(
        12,
        Math.min(x, window.innerWidth - width - 12)
      ),
      y: Math.max(
        12,
        Math.min(
          event.clientY - height / 2,
          window.innerHeight - height - 12
        )
      ),
    });
  }

  function openProject(
    trigger: HTMLButtonElement
  ) {
    setPreview(null);
    opener.current = trigger;
    setOpened("spendwise");
  }

  function closeProject() {
    setOpened(null);

    requestAnimationFrame(() => {
      opener.current?.focus({
        preventScroll: true,
      });
    });
  }

  return (
    <ScrollReveal>
      <section
        id="work"
        className={styles.section}
        aria-labelledby="works-title"
      >
        <div
          className={styles.index} data-reveal-index
          data-reveal="text"
        >
          <span>02 / SELECTED WORKS</span>
          <span>2026</span>
        </div>

        <h2
          id="works-title"
          className={styles.heading}
          tabIndex={-1}
         data-reveal-title>
<span data-title-line="normal"><span data-title-inner>Ideas into reality.</span></span>
</h2>

        <div className={styles.exhibition}>
          <div className={styles.list}>
            <button
              type="button"
              className={styles.project} data-cursor="project"
              data-active={preview !== null}
              data-reveal="text"
              onPointerEnter={move}
              onPointerMove={move}
              onPointerLeave={() => setPreview(null)}
              onClick={event =>
                openProject(event.currentTarget)
              }
            >
              <span className={styles.number}>01</span>

              <span className={styles.projectText}>
                <span className={styles.projectName}>
                  SpendWise
                </span>

                <span className={styles.projectCategory}>
                  Personal Finance / Web Application
                </span>

                <span className={styles.interactionHint}>
                  Hover to preview - Click to open
                </span>
              </span>

              <span
                className={styles.arrow}
                aria-hidden="true"
              >
                ↗
              </span>
            </button>

            <div
              className={`${styles.project} ${styles.privateRow}`}
              data-reveal="text"
            >
              <span className={styles.number}>02</span>

              <span className={styles.projectText}>
                <span className={styles.projectName}>
                  Mentrith
                </span>

                <span className={styles.projectCategory}>
                  In development
                </span>
              </span>

              <span
                className={styles.privateIndicator}
                aria-hidden="true"
              >
                -
              </span>
            </div>
          </div>
        </div>
      </section>

      <section
        id="projects"
        className={styles.section}
        aria-labelledby="projects-title"
      >
        <div
          className={styles.index} data-reveal-index
          data-reveal="text"
        >
          <span>03 / PROJECTS</span>
          <span>SELECTED PROJECTS</span>
        </div>

        <h2
          id="projects-title"
          className={styles.heading}
          tabIndex={-1}
         data-reveal-title>
<span data-title-line="normal"><span data-title-inner>Behind the work.</span></span>
</h2>

        <div className={styles.showcase}>
          <article
            id="spendwise"
            className={styles.feature}
            data-reveal="text"
          >
            <button
              type="button"
              className={styles.realArtwork} data-cursor="project" data-reveal-image
              onClick={event =>
                openProject(event.currentTarget)
              }
              aria-label="Open project - SpendWise"
            >
              <Image
                src="/projects/spendwise-preview.png"
                alt="SpendWise application interface"
                width={1440}
                height={900}
                unoptimized
              />

              <span className={styles.artworkAction}>
                OPEN PROJECT ↗
              </span>
            </button>

            <div className={styles.featureDetails}>
              <span>PERSONAL FINANCE</span>
              <h3>SpendWise</h3>

              <p>
                Understand where your money goes.
              </p>

              <button
                type="button"
                className={styles.caseLink} data-cursor="project"
                onClick={event =>
                  openProject(event.currentTarget)
                }
              >
                OPEN PROJECT ↗
              </button>
            </div>
          </article>

          <article
            id="mentrith"
            className={styles.feature}
            data-reveal="text"
          >
            <div className={styles.privateArtwork}>
              <span>Mentrith</span>
              <small>In development</small>
            </div>
          </article>
        </div>
      </section>

      {preview && !opened && createPortal(
        <div
          className={styles.floatingPreview}
          style={{
            left: preview.x,
            top: preview.y,
          }}
          aria-hidden="true"
        >
          <div className={styles.floatingWindow}>
            <div className={styles.windowBar}>
              <div className={styles.windowDots}>
                <i />
                <i />
                <i />
              </div>

              <span>SpendWise</span>
            </div>

            <Image
              src="/projects/spendwise-preview.png"
              alt=""
              width={1440}
              height={900}
              unoptimized
            />

            <div className={styles.windowFooter}>
              PROJECT PREVIEW
            </div>
          </div>
        </div>,
        document.body
      )}

      {opened && (
        <ProjectOverlay
          projectId={opened}
          onClose={closeProject}
        />
      )}
    </ScrollReveal>
  );
}

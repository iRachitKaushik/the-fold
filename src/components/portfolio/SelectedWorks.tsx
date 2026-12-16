"use client";

import Image from "next/image";
import { useRef, useState, type PointerEvent } from "react";
import ScrollReveal from "@/components/motion/ScrollReveal";
import ProjectOverlay from "./ProjectOverlay";
import styles from "./works.module.css";
import ui from "./learning.module.css";

function trace(target: number, binary: boolean) {
  const steps: number[] = [];
  let low = 1, high = 32;
  while (low <= high) {
    const probe = binary ? Math.floor((low + high) / 2) : low;
    steps.push(probe);
    if (probe === target) break;
    if (probe < target) low = probe + 1;
    else high = probe - 1;
  }
  return steps;
}

function SearchLab() {
  const [target, setTarget] = useState(27);
  const [binary, setBinary] = useState(true);
  const [step, setStep] = useState(1);
  const steps = trace(target, binary);
  const current = steps[step - 1];

  return (
    <section id="lab" className={styles.section} aria-labelledby="lab-title">
      <div className={styles.index} data-reveal="text">
        <span>03 / ENGINEERING LAB</span>
        <span>ALGORITHMS / SEARCH</span>
      </div>
      <div className={ui.lab}>
        <h2 id="lab-title" className={styles.heading}>How many guesses?</h2>
        <p>Find a number in a sorted list of 32 values. Linear search starts at the left. Binary search checks the middle and discards half the remaining range.</p>
        <div className={ui.controls}>
          <button type="button" aria-pressed={!binary} onClick={() => { setBinary(false); setStep(1); }}>Linear</button>
          <button type="button" aria-pressed={binary} onClick={() => { setBinary(true); setStep(1); }}>Binary</button>
          <label>Target {target}{" "}
            <input type="range" min={1} max={32} value={target}
              onChange={e => { setTarget(Number(e.target.value)); setStep(1); }} />
          </label>
        </div>
        <div className={ui.bars} aria-hidden="true">
          {Array.from({ length: 32 }, (_, i) => (
            <i key={i} style={{ height: (i + 1) * 3.125 + "%" }}
              data-checked={steps.slice(0, step).includes(i + 1)}
              data-found={i + 1 === current} />
          ))}
        </div>
        <div className={ui.labOutput}>
          <output aria-live="polite">
            Step {step} · {current === target ? "Found " + current :
              current < target ? current + " is too low" : current + " is too high"}
          </output>
          <span>Linear {target} vs binary {trace(target, true).length} comparisons</span>
        </div>
        <div className={ui.controls}>
          <button type="button" onClick={() => setStep(step >= steps.length ? 1 : step + 1)}>
            {step === steps.length ? "Restart" : "Next step →"}
          </button>
          <button type="button" onClick={() => setStep(steps.length)}>Show result</button>
        </div>
      </div>
    </section>
  );
}

function tilt(event: PointerEvent<HTMLDivElement>) {
  if (event.pointerType !== "mouse" || matchMedia("(prefers-reduced-motion: reduce)").matches ||
    document.querySelector('[data-render-state="paused"]')) return;
  const el = event.currentTarget;
  const box = el.getBoundingClientRect();
  el.style.setProperty("--rx", (0.5 - (event.clientY - box.top) / box.height) * 9 + "deg");
  el.style.setProperty("--ry", ((event.clientX - box.left) / box.width - 0.5) * 11 + "deg");
}

export default function SelectedWorks() {
  const [opened, setOpened] = useState(false);
  const opener = useRef<HTMLButtonElement>(null);

  function closeProject() {
    setOpened(false);
    requestAnimationFrame(() => opener.current?.focus({ preventScroll: true }));
  }

  return (
    <ScrollReveal>
      <section id="work" className={styles.section} aria-labelledby="works-title">
        <div className={styles.index} data-reveal="text">
          <span>02 / SELECTED WORKS</span>
          <span>2026</span>
        </div>
        <h2 id="works-title" className={styles.heading} data-reveal-title>
          <span data-title-line="normal"><span data-title-inner>Behind the work.</span></span>
        </h2>
        <div id="projects">
          <article id="spendwise" className={ui.study}>
            <div className={ui.studyGrid}>
              <div className={ui.studyArt} onPointerMove={tilt}
                onPointerLeave={e => {
                  e.currentTarget.style.removeProperty("--rx");
                  e.currentTarget.style.removeProperty("--ry");
                }}>
                <div>
                  <button ref={opener} type="button" onClick={() => setOpened(true)}
                    className={styles.realArtwork} data-cursor="project" aria-label="Open project - SpendWise">
                    <Image src="/projects/spendwise-preview.png" width={1440} height={900}
                      alt="SpendWise finance dashboard" unoptimized />
                    <span className={styles.artworkAction}>OPEN PROJECT ↗</span>
                  </button>
                </div>
              </div>
              <div>
                <small>PERSONAL FINANCE / WEB APPLICATION</small>
                <h3>SpendWise</h3>
                <p>What remains after expenses? SpendWise puts net balance beside income and spending so someone can answer that question before diving into individual transactions.</p>
                <details>
                  <summary>Explore the design</summary>
                  <p><b>First visit.</b> The public demo uses labelled sample data. Visitors can see the outcome before signing up or entering personal transactions.</p>
                  <p><b>Recurring costs.</b> Bills and subscriptions have their own place alongside savings goals. This separates ongoing commitments from one-off purchases.</p>
                  <p><b>What I would test next.</b> Can a first-time user spot which category changed most this month without going through each transaction?</p>
                </details>
              </div>
            </div>
          </article>
          <article id="mentrith" className={ui.study}>
            <div className={ui.studyGrid}>
              <div>
                <small>LEARNING SOFTWARE / In development</small>
                <h3>Mentrith</h3>
                <p>Solving a problem with a hint and solving it a week later unaided are different achievements. I’m building a DSA practice platform that tracks the difference.</p>
                <p><b>Design choice.</b> Keep the recommendation rules explainable. A learner should be able to see why an earlier topic has come back for review.</p>
              </div>
              <div>
                <small>PROPOSED PRACTICE LOOP</small>
                <div className={ui.pathway}><span>Attempt</span> → <span>Review</span> → <span>Retry</span></div>
                <p><b>Architecture.</b> A Next.js and TypeScript interface talks to a Python FastAPI backend backed by PostgreSQL. Keeping the backend in one application makes it easier to test changes across the practice and review flows.</p>
              </div>
            </div>
          </article>
        </div>
      </section>
      <SearchLab />
      {opened && <ProjectOverlay projectId="spendwise" onClose={closeProject} />}
    </ScrollReveal>
  );
}

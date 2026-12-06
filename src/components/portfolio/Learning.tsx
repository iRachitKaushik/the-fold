"use client";

import { useState } from "react";
import ScrollReveal from "@/components/motion/ScrollReveal";
import styles from "./learning.module.css";

const areas = [
  {
    title: "Computer Science",
    topics: [
      "Data Structures",
      "Algorithms",
      "Object-Oriented Programming",
      "Database Management",
    ],
    description:
      "Developing a strong foundation in computational thinking, problem solving and efficient algorithms.",
  },
  {
    title: "Software Engineering",
    topics: [
      "Python",
      "C++",
      "Java",
      "Git",
      "Web Development",
    ],
    description:
      "Learning to build reliable, maintainable software through practical implementation and experimentation.",
  },
  {
    title: "Artificial Intelligence",
    topics: [
      "Mathematics",
      "Machine Learning",
      "Deep Learning",
      "Intelligent Systems",
    ],
    description:
      "Exploring the mathematical and computational foundations of intelligent software.",
  },
  {
    title: "Product Engineering",
    topics: [
      "System Design",
      "Research",
      "Product Development",
      "Experimentation",
    ],
    description:
      "Turning ideas into useful products through research, iterative development and continuous improvement.",
  },
];

export default function Learning() {
  const [active, setActive] =
    useState<number | null>(null);

  return (
    <ScrollReveal>
      <section
        id="learning"
        className={styles.section}
        aria-labelledby="learning-title"
      >
        <div
          className={styles.index} data-reveal-index
          data-reveal="text"
        >
          <span>04 / LEARNING</span>
          <span>CONTINUOUS DEVELOPMENT</span>
        </div>

        <div
          className={styles.statement}
        >
          <h2 id="learning-title" data-reveal-title>
<span data-title-line="normal"><span data-title-inner>Never finished.</span></span>
<span data-title-line="muted"><span data-title-inner>Always evolving.</span></span>
</h2>
        </div>

        <div className={styles.list}>
          {areas.map((area, i) => {
            const expanded = active === i;

            return (
              <article
                key={area.title}
                className={styles.area}
                data-expanded={expanded}
                data-reveal="text"
              >
                <h3>
                  <button
                    type="button"
                    className={styles.trigger}
                    aria-expanded={expanded}
                    aria-controls={`learning-panel-${i}`}
                    onClick={() =>
                      setActive(expanded ? null : i)
                    }
                  >
                    <span className={styles.number}>
                      {String(i + 1).padStart(2, "0")}
                    </span>

                    <span className={styles.title}>
                      {area.title}
                    </span>

                    <span
                      className={styles.symbol}
                      aria-hidden="true"
                    >
                      +
                    </span>
                  </button>
                </h3>

                <div
                  id={`learning-panel-${i}`}
                  className={styles.panel}
                  aria-hidden={!expanded}
                >
                  <div className={styles.panelInner}>
                    <div className={styles.content}>
                      <p>{area.description}</p>

                      <ul className={styles.topics}>
                        {area.topics.map(topic => (
                          <li key={topic}>{topic}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        <div
          className={styles.endnote}
          data-reveal="text"
        >
          LEARNING THROUGH BUILDING.
        </div>
      </section>
    </ScrollReveal>
  );
}

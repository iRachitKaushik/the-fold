import ScrollReveal from "@/components/motion/ScrollReveal";
import styles from "./about.module.css";

export default function About() {
  return (
    <ScrollReveal>
    <section
      id="about" tabIndex={-1}
      className={styles.section}
      aria-labelledby="about-title"
    >
      <div className={styles.index} data-reveal-index data-reveal="text">
        <span>01 / ABOUT</span>
        <span>RACHIT KAUSHIK</span>
      </div>

      <div className={styles.statement}>
        <p data-reveal="text">CURIOUS BY NATURE.</p>

        <h2 id="about-title" data-reveal-title>
<span data-title-line="normal"><span data-title-inner>I build to understand.</span></span>
<span data-title-line="muted"><span data-title-inner>I learn to create.</span></span>
</h2>
      </div>

      <div className={styles.details}>
        <div className={styles.focus} data-reveal="text">
          <span>01 / FOCUS</span>

          <ul>
            <li>Software Engineering</li>
            <li>Artificial Intelligence</li>
            <li>Machine Learning</li>
            <li>Product Development</li>
          </ul>
        </div>

        <div className={styles.description}>
          <p data-reveal="text">
            I&apos;m Rachit Kaushik, an aspiring AI engineer
            and independent builder exploring the
            intersection of intelligence, technology
            and human problems.
          </p>

          <p data-reveal="text">
            My approach is simple - understand the
            fundamentals, question assumptions and
            turn knowledge into meaningful products.
          </p>

          <p data-reveal="text">
            I&apos;m working towards becoming a better
            engineer while exploring the possibilities
            of building intelligent software.
          </p>
        </div>
      </div>

      <div className={styles.endnote} data-reveal="text">
        ALWAYS LEARNING. ALWAYS BUILDING.
      </div>
    </section>
    </ScrollReveal>
  );
}

import FoldStructure from "@/components/architecture/FoldStructure";
import styles from "./page.module.css";

export default function Home() {
  return (
    <div className={styles.environment}>
      <a className={styles.skipLink} href="#main">
        Skip to content
      </a>

      <header className={styles.header}>
        <a
          href="#threshold"
          className={styles.wordmark}
          aria-label="RK — Home"
        >
          RK
        </a>

        <span className={styles.headerLabel}>
          THE FOLD / V2.0
        </span>

        <nav className={styles.navigation} aria-label="Main navigation">
          <a href="#work">Work</a>
          <a href="#lab">Lab</a>
          <a href="#contact">Contact</a>
        </nav>
      </header>

      <main id="main" tabIndex={-1}>
        <section
          id="threshold"
          className={styles.hero}
          aria-labelledby="hero-title"
        >
          <div className={styles.heroContent}>
            <p className={styles.annotation}>
              01 / THRESHOLD
            </p>

            <h1 id="hero-title" className={styles.heroTitle}>
              RACHIT
              <br />
              KAUSHIK.
            </h1>

            <p className={styles.identity}>
              Independent Builder.
            </p>

            <a href="#work" className={styles.explore}>
              EXPLORE WORK
              <span aria-hidden="true">↗</span>
            </a>
          </div>

          <div className={styles.architecture}>
            <div className={styles.structure}>
              <FoldStructure />
            </div>

            <span className={styles.figureLabel}>
              FIG.001 / RECURSIVE ARCHITECTURE
            </span>
          </div>
        </section>

        <div className={styles.statusBar}>
          <span>RK / DIGITAL ENVIRONMENT</span>
          <a href="#about">SCROLL TO EXPLORE ↓</a>
        </div>

        <section id="about" className={styles.chapter}>
          <p className={styles.annotation}>02 / PERSPECTIVE</p>
          <h2>The builder.</h2>
          <p>
            Exploring software engineering, computational
            systems and artificial intelligence through
            independent projects.
          </p>
        </section>

        <section id="work" className={styles.chapter}>
          <p className={styles.annotation}>03 / ARCHITECTURE</p>
          <h2>Selected systems.</h2>

          <div className={styles.projects}>
            <article className={styles.project}>
              <span className={styles.annotation}>
                001 / PRODUCT
              </span>
              <h3>SpendWise</h3>
              <p>Personal finance application.</p>
            </article>

            <article className={styles.project}>
              <span className={styles.annotation}>
                002 / IN DEVELOPMENT
              </span>
              <h3>Cognivary</h3>
              <p>Experimental intelligence system.</p>
            </article>
          </div>
        </section>

        <section id="lab" className={styles.chapter}>
          <p className={styles.annotation}>04 / UNKNOWN</p>
          <h2>The laboratory.</h2>
          <p>Computational experiments — in development.</p>
        </section>

        <section id="process" className={styles.chapter}>
          <p className={styles.annotation}>05 / PROCESS</p>
          <h2>Continuously building.</h2>
          <p>Learning and development timeline — coming later.</p>
        </section>

        <section id="contact" className={styles.chapter}>
          <p className={styles.annotation}>06 / INFINITE</p>
          <h2>Connect.</h2>
          <a
            className={styles.explore}
            href="https://github.com/iRachitKaushik"
          >
            GITHUB <span aria-hidden="true">↗</span>
          </a>
        </section>
      </main>

      <footer className={styles.footer}>
        <span>RK / THE FOLD</span>
        <a href="#threshold">BACK TO TOP ↑</a>
      </footer>
    </div>
  );
}

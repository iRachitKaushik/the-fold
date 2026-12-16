import type { Metadata } from "next";
import AdaptiveCursor from "@/components/motion/AdaptiveCursor";
import SmoothScroll from "@/components/motion/SmoothScroll";
import Navigation from "@/components/portfolio/Navigation";
import Contact from "@/components/portfolio/Contact";
import Learning, { CodingActivity } from "@/components/portfolio/Learning";
import SelectedWorks from "@/components/portfolio/SelectedWorks";
import About from "@/components/portfolio/About";
import IndiaClock from "./IndiaClock";
import GyrosLab from "./GyrosLab";
import { generateEventHorizon } from "./eventHorizon";
import styles from "./gyros.module.css";


export const metadata: Metadata = {
  metadataBase: new URL(
    "https://rachitkaushik.engineer"
  ),

  title: {
    absolute: "Rachit Kaushik - Independent Builder",
  },
  description:
    "Aspiring AI engineer and independent builder from India. Exploring artificial intelligence, software engineering and product development.",

  authors: [{ name: "Rachit Kaushik" }],
  creator: "Rachit Kaushik",

  robots: {
    index: false,
    follow: false,
  },

  alternates: {
    canonical: null,
  },

  openGraph: {
    title: "Rachit Kaushik - Independent Builder",
    description:
      "Exploring intelligence, engineering and meaningful technology.",
    type: "website",
    locale: "en_IN",
    siteName: "Rachit Kaushik",
  },

  twitter: {
    card: "summary_large_image",
    title: "Rachit Kaushik - Independent Builder",
    description:
      "Aspiring AI Engineer | Independent Builder",
  },
};

function StaticHorizon() {
  const data = generateEventHorizon(3200);

  return (
    <svg
      viewBox="0 0 500 500"
      className={styles.fallback}
      aria-hidden="true"
    >
      {Array.from(
        { length: data.seeds.length },
        (_, i) => {
          const x = data.positions[i * 3];
          const y = data.positions[i * 3 + 1];
          const z = data.positions[i * 3 + 2];

          const perspective = 6.4 / (6.4 - z);

          return (
            <circle
              key={i}
              cx={(250 + x * 100 * perspective).toFixed(3)}
              cy={(250 - y * 100 * perspective).toFixed(3)}
              r={(0.5 + data.seeds[i] * 0.5).toFixed(3)}
              fill="#E0E6EF"
              opacity={(0.45 + z * 0.19).toFixed(3)}
            />
          );
        }
      )}
    </svg>
  );
}

export default function GyrosPage() {
  return (
    <>
    <div
      className={styles.scrollTrack}
      id="home"
      data-gyros-track
    >
      <main
        className={styles.page}
        data-gyros-screen
      >
      <header className={styles.header}>
        <span>RK.</span>
      </header>

      <div
        className={`${styles.heading} ${styles.identityHeading}`}
      >
        <h1 tabIndex={-1}>Rachit Kaushik</h1>

        <div className={styles.identityDetails}>
          <p className={styles.location}>
            <IndiaClock />
          </p>

          <p className={styles.degree}>
            B.Tech CSE (AI &amp; ML)
          </p>

          <p className={styles.profession}>
            Aspiring AI Engineer
          </p>
        </div>
      </div>

      <GyrosLab fallback={<StaticHorizon />} />
    </main>
    </div>
    <CodingActivity />
    <About />
    <SelectedWorks />
    <Learning />
    <Contact />
    <Navigation />
    <SmoothScroll />
    <AdaptiveCursor />
    </>
  );
}

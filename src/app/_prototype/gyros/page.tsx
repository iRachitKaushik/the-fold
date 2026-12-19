import { portfolioProjects } from "@/content/portfolioProjects";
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
    "I build software in India. Explore SpendWise for tracking cash and UPI spending, and Mentrith for planning coding practice.",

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
      "I build software in India. Explore SpendWise for tracking cash and UPI spending, and Mentrith for planning coding practice.",
    type: "website",
    locale: "en_IN",
    siteName: "Rachit Kaushik",
  },

  twitter: {
    card: "summary_large_image",
    title: "Rachit Kaushik - Independent Builder",
    description:
      "I build software in India. Explore SpendWise for tracking cash and UPI spending, and Mentrith for planning coding practice.",
  },
};

function StaticHorizon() {
  const data = generateEventHorizon(3200);

  // Batch the static stars so hydration only needs eight SVG paths.
  const layers = Array<string>(8).fill("");
  data.seeds.forEach((seed, i) => {
    const z = data.positions[i * 3 + 2];
    const scale = 640 / (6.4 - z);
    const x = 250 + data.positions[i * 3] * scale;
    const y = 250 - data.positions[i * 3 + 1] * scale;
    const depth = Math.max(0, Math.min(3, Math.round(1.5 + z)));
    layers[2 * depth + Number(seed > 0.5)] +=
      `M${x.toFixed(1)} ${y.toFixed(1)}h.01`;
  });

  return (
    <svg
      viewBox="0 0 500 500"
      className={styles.fallback}
      aria-hidden="true"
    >
      {layers.map((path, i) => (
        <path key={i} d={path} fill="none" stroke="#E0E6EF"
          strokeLinecap="round" strokeWidth={i % 2 ? 1.7 : 1.1}
          opacity={0.22 + Math.floor(i / 2) * 0.15} />
      ))}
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

          <a className={styles.feature} href={portfolioProjects[0].liveUrl}
            target="_blank" rel="noopener noreferrer">
            <strong>SpendWise</strong>
            <span>Track cash and UPI spending in one place</span>
            <span aria-hidden="true">↗</span>
          </a>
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

import type { Metadata } from "next";

import Portfolio, {
  metadata as portfolioMetadata,
} from "./_prototype/gyros/page";

export const metadata: Metadata = {
  ...portfolioMetadata,
  robots: {
    index: false,
    follow: false,
  },
};

export default function Home() {
  return (
    <>
      <a
        href="#about"
        className="portfolio-skip-link"
      >
        Skip to content
      </a>
      <Portfolio />
    </>
  );
}

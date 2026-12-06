import { seo, indexable } from "@/content/seo";
import type { Metadata } from "next";

import Portfolio, {
  metadata as portfolioMetadata,
} from "./_prototype/gyros/page";

export const metadata: Metadata = {
  ...portfolioMetadata,

  metadataBase: new URL(seo.url),

  title: {
    absolute: seo.title,
  },

  description: seo.description,

  alternates: {
    canonical: indexable ? seo.url : null,
  },

  robots: {
    index: indexable,
    follow: indexable,
    googleBot: {
      index: indexable,
      follow: indexable,
    },
  },

  openGraph: {
    title: seo.title,
    description: seo.description,
    url: seo.url,
    siteName: seo.name,
    type: "website",
    locale: "en_IN",
  },

  twitter: {
    card: "summary_large_image",
    title: seo.title,
    description: seo.description,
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
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Person",
            "@id": `${seo.url}/#person`,
            name: seo.name,
            url: seo.url,
            description: seo.description,
            sameAs: [seo.github],
          }).replace(/</g, "\\u003c"),
        }}
      />
      <Portfolio />
    </>
  );
}

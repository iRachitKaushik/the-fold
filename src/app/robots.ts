import type { MetadataRoute } from "next";
import { seo, indexable } from "@/content/seo";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
    },
    ...(indexable
      ? { sitemap: `${seo.url}/sitemap.xml` }
      : {}),
  };
}

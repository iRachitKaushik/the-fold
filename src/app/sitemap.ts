import type { MetadataRoute } from "next";
import { seo, indexable } from "@/content/seo";

export default function sitemap(): MetadataRoute.Sitemap {
  if (!indexable) return [];

  return [
    {
      url: `${seo.url}/`,
    },
  ];
}

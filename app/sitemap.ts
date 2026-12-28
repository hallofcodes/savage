import type { MetadataRoute } from "next";
import { absoluteUrl, pages } from "@/lib/pages";

export default function sitemap(): MetadataRoute.Sitemap {
  return Object.entries(pages).map(([path, page]) => ({
    url: absoluteUrl(path),
    lastModified: page.updated,
  }));
}

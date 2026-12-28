import type { Metadata } from "next";
import { db } from "@/lib/db";

const SITE_URL = "https://savage.hallofcodes.org";

export interface PageInfo {
  title: string;
  description: string;
  /** Short line drawn on the share image. */
  headline: string;
  /** Date of the last real content change, used in the sitemap. */
  updated: string;
}

const users = await db.user.findMany({
  select: { handle: true },
});

export const pages: Record<string, PageInfo> = {
  "/": {
    title: "Savage 🔥",
    description: "If you want to be savage.",
    headline: "Anonymous messaging platform",
    updated: "2026-12-29",
  },
  ...Object.fromEntries(
    users.map((user) => [
      `/u/${user.handle}`,
      {
        title: `${user.handle} | Savage 🔥`,
        description: `Send anonymous messages to ${user.handle}. No account needed!`,
        headline: `Anonymous messaging page of ${user.handle}`,
        updated: "2026-12-29",
      },
    ]),
  ),
};

export function ogSlug(path: string) {
  return `${path === "/" ? "home" : path.slice(1).replaceAll("/", "-")}.png`;
}

export function pageMetadata(path: string): Metadata {
  const { title, description, headline } = pages[path];
  const image = {
    url: `/og/${ogSlug(path)}`,
    width: 1200,
    height: 630,
    alt: `Savage: ${headline}`,
  };

  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      title,
      description,
      url: path,
      siteName: "Savage",
      locale: "en_US",
      type: "website",
      images: [image],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [image],
    },
  };
}

export function absoluteUrl(path: string) {
  return path === "/" ? SITE_URL : `${SITE_URL}${path}`;
}

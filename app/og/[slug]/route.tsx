import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { cacheLife } from "next/cache";
import { ImageResponse } from "next/og";
import { ogSlug, pages } from "@/lib/pages";

export function generateStaticParams() {
  return Object.keys(pages).map((path) => ({ slug: ogSlug(path) }));
}

async function draw(headline: string) {
  "use cache";
  cacheLife("max");

  const image = new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: 72,
        background: "#F44336",
        color: "#ffffff",
      }}
    >
      <div style={{ fontSize: 44 }}>Savage 🔥</div>
      <div style={{ fontSize: 88, lineHeight: 1.05, letterSpacing: -3 }}>
        {headline}
      </div>
      <div style={{ fontSize: 32 }}>savage.hallofcodes.org</div>
    </div>,
    { width: 1200, height: 630 },
  );
  return image.arrayBuffer();
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params;
  const path = Object.keys(pages).find((key) => ogSlug(key) === slug);
  if (!path) return new Response("Not found", { status: 404 });

  return new Response(await draw(pages[path].headline), {
    headers: { "Content-Type": "image/png" },
  });
}

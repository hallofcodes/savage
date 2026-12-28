import { notFound } from "next/navigation";
import { requireSetup } from "@/lib/auth";

const TITLES = { terms: "Terms of Use", privacy: "Privacy Policy", guidelines: "Community Guidelines" };

export default async function Legal({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  
  if (!Object.hasOwn(TITLES, slug)) notFound();
  
  const key = slug as keyof typeof TITLES;
  const settings = await requireSetup();
  
  return (
    <article className="mx-auto max-w-3xl px-4 py-12">
      <h1 className="mb-6 text-4xl font-black">{TITLES[key]}</h1>
      <div className="leading-relaxed whitespace-pre-wrap text-neutral-300">{settings[key]}</div>
    </article>
  );
}

"use client";

import { IconProp } from "@fortawesome/fontawesome-svg-core";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import type { Route } from "next";
import Link from "next/link";
import { usePathname } from "next/navigation";

export default function Tabs({
  label,
  items,
}: {
  label: string;
  items: [Route, string, IconProp][];
}) {
  const path = usePathname();

  return (
    <nav
      aria-label={label}
      className="flex gap-1 overflow-x-auto md:w-52 md:shrink-0 md:flex-col"
    >
      {items.map(([href, text, icon]) => (
        <Link
          key={href}
          href={href}
          aria-current={path === href ? "page" : undefined}
          className="rounded-xl px-4 py-2 text-sm font-medium whitespace-nowrap text-neutral-400 hover:bg-neutral-900 aria-[current=page]:bg-orange-500/15 aria-[current=page]:text-orange-400"
        >
          <FontAwesomeIcon icon={icon} className="mr-2" />
          {text}
        </Link>
      ))}
    </nav>
  );
}

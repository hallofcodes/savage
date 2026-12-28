"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { signOut } from "@/app/actions";
import {
  faInbox,
  faKey,
  faRightFromBracket,
  faShield,
  faUser,
} from "@fortawesome/free-solid-svg-icons";
import { faCss3Alt } from "@fortawesome/free-brands-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { IconProp } from "@fortawesome/fontawesome-svg-core";
import type { Route } from "next";

export default function ProfileMenu({
  handle,
  name,
  admin,
}: {
  handle: string;
  name: string;
  admin: boolean;
}) {
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const path = usePathname();

  useEffect(() => setOpen(false), [path]);

  useEffect(() => {
    const away = (e: Event) => {
      if (
        e instanceof KeyboardEvent
          ? e.key === "Escape"
          : !box.current?.contains(e.target as Node)
      )
        setOpen(false);
    };
    document.addEventListener("pointerdown", away);
    document.addEventListener("keydown", away);
    return () => {
      document.removeEventListener("pointerdown", away);
      document.removeEventListener("keydown", away);
    };
  }, []);

  type NavLink = [Route, string, IconProp];

  const links: NavLink[] = [
    [`/u/${handle}` as Route, "My public page", faUser],
    ["/dashboard", "Inbox", faInbox],
    ["/dashboard/appearance", "Appearance", faCss3Alt],
    ["/dashboard/key", "My key", faKey],
    ...(admin ? ([["/admin", "Admin", faShield]] satisfies NavLink[]) : []),
  ];

  return (
    <div ref={box} className="relative">
      <button
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        aria-label="Account menu"
        className="flex items-center gap-2 rounded-full border border-neutral-800 bg-neutral-900 py-1 pr-3 pl-1 hover:border-orange-500"
      >
        <span className="flex size-8 items-center justify-center rounded-full bg-gradient-to-br from-orange-600 to-amber-400 font-black text-neutral-950">
          {name[0].toUpperCase()}
        </span>
        <span className="max-w-32 truncate text-sm font-bold">@{handle}</span>
        <span className="text-xs text-neutral-500">▾</span>
      </button>

      {open && (
        <div className="absolute right-0 z-50 mt-2 flex w-56 flex-col rounded-2xl border border-neutral-800 bg-neutral-900 p-2 shadow-2xl">
          {links.map(([href, label, icon]) => (
            <Link
              key={href}
              href={href}
              onClick={() => setOpen(false)}
              className="flex items-center gap-3 rounded-xl px-3 py-2 text-sm hover:bg-neutral-800"
            >
              <FontAwesomeIcon icon={icon} className="w-4 shrink-0" />
              <span>{label}</span>
            </Link>
          ))}
          <form
            action={signOut}
            className="mt-1 border-t border-neutral-800 pt-1"
          >
            <button className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left text-sm text-red-400 hover:bg-neutral-800">
              <FontAwesomeIcon
                icon={faRightFromBracket}
                className="w-4 shrink-0"
              />
              <span>Sign out</span>
            </button>
          </form>
        </div>
      )}
    </div>
  );
}

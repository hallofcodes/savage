"use client";

import Link from "next/link";
import { useState } from "react";

export default function ShareLink({ handle }: { handle: string }) {
  const [copied, setCopied] = useState(false);

  return (
    <div className="flex items-center justify-between gap-2 rounded-xl bg-neutral-900 p-3">
      <Link
        href={`/u/${handle}`}
        className="truncate text-orange-400 underline"
      >
        /u/{handle}
      </Link>
      <button
        className="ghost"
        onClick={() =>
          navigator.clipboard
            ?.writeText(`${location.origin}/u/${handle}`)
            .then(() => setCopied(true))
        }
      >
        {copied ? "Copied ✓" : "Copy link"}
      </button>
    </div>
  );
}

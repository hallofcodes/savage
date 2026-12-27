"use client";

import { startTransition, useActionState, useEffect, useState } from "react";
import type { State } from "@/app/actions";
import { cleanInline } from "@/lib/css";

const PRESETS: [string, string][] = [
  ["Plain", ""],
  [
    "🔥 Fire",
    "background: linear-gradient(90deg, #7c1d06, #c2410c); color: #fff7ed; font-weight: 700;",
  ],
  [
    "💜 Neon",
    "background: #12001f; color: #f0abfc; text-shadow: 0 0 8px #d946ef; border: 1px solid #d946ef;",
  ],
  ["🧊 Ice", "background: #e0f2fe; color: #0c4a6e; font-style: italic;"],
];

export default function AnonForm({
  action,
  hidden,
  placeholder,
  max,
  submit,
}: {
  action: (s: State, f: FormData) => Promise<State>;
  hidden: Record<string, string>;
  placeholder: string;
  max: number;
  submit: string;
}) {
  const [state, formAction, pending] = useActionState(action, {});
  const [body, setBody] = useState("");
  const [style, setStyle] = useState("");
  
  // Clear only after a successful send, so a rejected message is not lost.
  useEffect(() => {
    if (state.ok) setBody("");
  }, [state]);
  
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const f = new FormData(e.currentTarget);
        startTransition(() => formAction(f));
      }}
      className="space-y-2"
    >
      {Object.entries(hidden).map(([k, v]) => (
        <input key={k} type="hidden" name={k} value={v} />
      ))}
      <textarea
        name="body"
        required
        maxLength={max}
        rows={2}
        value={body}
        onChange={(e) => setBody(e.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
        className="field"
      />
      <details className="text-sm">
        <summary className="cursor-pointer opacity-70">
          🎨 Style it with CSS
        </summary>
        <div className="mt-2 flex flex-wrap gap-2">
          {PRESETS.map(([label, css]) => (
            <button
              type="button"
              key={label}
              className="ghost"
              onClick={() => setStyle(css)}
            >
              {label}
            </button>
          ))}
        </div>
        <textarea
          name="style"
          rows={2}
          maxLength={600}
          value={style}
          onChange={(e) => setStyle(e.target.value)}
          placeholder="color: gold; font-size: 20px;"
          aria-label="Your CSS"
          className="field mt-2 font-mono text-xs"
        />
        <div className="sv-jail mt-2 rounded-lg p-2" style={cleanInline(style)}>
          {body || "Preview"}
        </div>
      </details>
      <button className="button" disabled={pending}>
        {submit}
      </button>
      {(state.ok || state.error) && (
        <p role="status" className="text-sm">
          {state.ok || state.error}
        </p>
      )}
    </form>
  );
}

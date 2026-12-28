"use client";

import { useState } from "react";
import { saveProfile } from "@/app/actions";
import { CLASSES, cleanSheet, THEMES } from "@/lib/css";
import Profile from "./Profile";
import { useForm } from "./useForm";

export default function StyleEditor({
  user,
}: {
  user: { name: string; handle: string; bio: string; css: string };
}) {
  const { state, pending, onSubmit } = useForm(saveProfile);
  const [name, setName] = useState(user.name);
  const [bio, setBio] = useState(user.bio);
  const [css, setCss] = useState(user.css);
  const { dropped } = cleanSheet(css);

  return (
    <div className="flex flex-col gap-4 xl:flex-row xl:items-start">
      <form onSubmit={onSubmit} className="panel flex-1 space-y-3">
        <input
          name="name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          maxLength={40}
          aria-label="Display name"
          className="field"
        />
        <input
          name="bio"
          value={bio}
          onChange={(e) => setBio(e.target.value)}
          maxLength={160}
          placeholder="bio"
          aria-label="Bio"
          className="field"
        />
        <div className="flex flex-wrap gap-2">
          {THEMES.map(([label, theme]) => (
            <button
              type="button"
              key={label}
              aria-pressed={css === theme}
              onClick={() => setCss(theme)}
              className="ghost aria-pressed:border-orange-500 aria-pressed:bg-orange-500/20"
            >
              {label}
            </button>
          ))}
        </div>
        <textarea
          name="css"
          value={css}
          onChange={(e) => setCss(e.target.value)}
          maxLength={5000}
          rows={12}
          spellCheck={false}
          aria-label="Profile CSS"
          className="field font-mono text-xs"
        />
        <p className="text-xs text-neutral-400">
          Classes: {CLASSES.map((c) => `.${c}`).join(" ")}. @keyframes works
          too.
        </p>
        {dropped.length > 0 && (
          <p className="text-xs text-amber-300">
            Blocked for safety: {dropped.join(", ")}
          </p>
        )}
        <div className="flex items-center gap-3">
          <button className="btn" disabled={pending}>
            Save changes
          </button>
          {state.ok && (
            <span role="status" className="text-sm text-green-400">
              {state.ok} ✓
            </span>
          )}
        </div>
      </form>
      <div className="flex-1 overflow-hidden rounded-2xl border border-neutral-800">
        <p className="border-b border-neutral-800 bg-neutral-900 px-4 py-2 text-xs font-bold text-neutral-400">
          Live preview
        </p>
        <Profile css={css} name={name} handle={user.handle} bio={bio}>
          <div className="card space-y-3">
            <div className="message">“You think you’re savage?”</div>
            <div className="comment">An anonymous comment</div>
            <span className="button inline-block">Comment</span>
          </div>
        </Profile>
      </div>
    </div>
  );
}

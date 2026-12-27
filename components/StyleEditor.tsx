"use client";

import { startTransition, useActionState, useState } from "react";
import { saveProfile } from "@/app/actions";
import { CLASSES, cleanSheet, DEFAULT_CSS } from "@/lib/css";
import Profile from "./Profile";

export default function StyleEditor({
  user,
}: {
  user: { name: string; handle: string; bio: string; css: string };
}) {
  const [state, action, pending] = useActionState(saveProfile, {});
  const [name, setName] = useState(user.name);
  const [bio, setBio] = useState(user.bio);
  const [css, setCss] = useState(user.css);
  const { dropped } = cleanSheet(css);

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const f = new FormData(e.currentTarget);
        startTransition(() => action(f));
      }}
      className="space-y-3"
    >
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
      <textarea
        name="css"
        value={css}
        onChange={(e) => setCss(e.target.value)}
        maxLength={5000}
        rows={10}
        spellCheck={false}
        aria-label="Profile CSS"
        className="field font-mono text-xs"
      />
      <p className="text-xs text-neutral-400">
        Classes: {CLASSES.map((c) => `.${c}`).join(" ")}. @keyframes works too.
      </p>
      {dropped.length > 0 && (
        <p className="text-xs text-amber-300">
          Blocked for safety: {dropped.join(", ")}
        </p>
      )}
      <div className="flex items-center gap-2">
        <button className="btn" disabled={pending}>
          Save
        </button>
        <button
          type="button"
          className="ghost"
          onClick={() => setCss(DEFAULT_CSS)}
        >
          Reset CSS
        </button>
        {state.ok && (
          <span role="status" className="text-sm">
            {state.ok}
          </span>
        )}
      </div>
      <p className="pt-2 text-sm font-bold">Live preview</p>
      <div className="overflow-hidden rounded-2xl border border-neutral-800">
        <Profile css={css} name={name} handle={user.handle} bio={bio}>
          <div className="card space-y-3">
            <div className="message">“You think you’re savage?”</div>
            <div className="comment">An anonymous comment</div>
            <span className="button inline-block">Comment</span>
          </div>
        </Profile>
      </div>
    </form>
  );
}

"use client";

import { savePages, saveSettings } from "@/app/actions";
import { useForm } from "./useForm";

export function SettingsForm({
  s,
}: {
  s: { siteName: string; tagline: string; registrationOpen: boolean };
}) {
  const { state, pending, onSubmit } = useForm(saveSettings);

  return (
    <form onSubmit={onSubmit} className="panel space-y-3">
      <h2 className="font-black">Site settings</h2>
      <input
        name="siteName"
        defaultValue={s.siteName}
        maxLength={30}
        required
        aria-label="Site name"
        className="field"
      />
      <input
        name="tagline"
        defaultValue={s.tagline}
        maxLength={80}
        required
        aria-label="Tagline"
        className="field"
      />
      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          name="registrationOpen"
          defaultChecked={s.registrationOpen}
          className="accent-orange-500"
        />{" "}
        Allow new accounts
      </label>
      <div className="flex items-center gap-3">
        <button className="btn" disabled={pending}>
          Save
        </button>
        {state.ok && (
          <span role="status" className="text-sm text-green-400">
            {state.ok} ✓
          </span>
        )}
      </div>
    </form>
  );
}

export function PagesForm({
  s,
}: {
  s: { terms: string; privacy: string; guidelines: string };
}) {
  const { state, pending, onSubmit } = useForm(savePages);
  const pages = [
    ["terms", "Terms of Use"],
    ["privacy", "Privacy Policy"],
    ["guidelines", "Community Guidelines"],
  ] as const;

  return (
    <form onSubmit={onSubmit} className="panel space-y-4">
      {pages.map(([id, label]) => (
        <label key={id} className="block space-y-1">
          <span className="font-bold">{label}</span>
          <textarea
            name={id}
            defaultValue={s[id]}
            rows={10}
            className="field text-sm"
          />
        </label>
      ))}
      <div className="flex items-center gap-3">
        <button className="btn" disabled={pending}>
          Save pages
        </button>
        {state.ok && (
          <span role="status" className="text-sm text-green-400">
            {state.ok} ✓
          </span>
        )}
      </div>
    </form>
  );
}

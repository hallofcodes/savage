"use client";

import Link from "next/link";
import { useState } from "react";
import { setup } from "@/app/actions";
import KeyCard from "./KeyCard";
import { useForm } from "./useForm";

export default function SetupWizard({ done }: { done: boolean }) {
  const { state, pending, onSubmit } = useForm(setup);
  const [step, setStep] = useState(0);
  const steps = ["Unlock", "Your site", "Admin account", "Admin key"];
  const current = state.key ? 3 : step;

  if (done && !state.key) {
    return <p className="py-20 text-center">Setup is already complete. <Link href="/" className="text-orange-400 underline">Go home</Link></p>;
  }

  const next = (e: React.MouseEvent<HTMLButtonElement>) => {
    const inputs = e.currentTarget.form!.querySelectorAll<HTMLInputElement>(`[data-step="${step}"] input`);
    if ([...inputs].every((i) => i.reportValidity())) setStep(step + 1);
  };

  return (
    <section className="mx-auto max-w-lg px-4 py-12">
      <h1 className="text-center text-3xl font-black">Set up your site</h1>
      <ol className="my-6 flex gap-2 text-center text-xs">
        {steps.map((s, i) => (
          <li key={s} className={`flex-1 border-t-4 pt-2 ${i <= current ? "border-orange-500 text-neutral-100" : "border-neutral-800 text-neutral-500"}`}>{s}</li>
        ))}
      </ol>
      <div className="panel">
        {state.key ? (
          <div className="flex flex-col items-center gap-3">
            <KeyCard secret={state.key} handle={state.handle!} />
            <Link href="/admin" className="ghost">I saved it, open admin →</Link>
          </div>
        ) : (
          <form onSubmit={onSubmit} onKeyDown={(e) => { if (e.key === "Enter" && step < 2) e.preventDefault(); }} className="space-y-4">
            <div data-step="0" hidden={step !== 0} className="space-y-3">
              <p className="text-sm text-neutral-400">Copy the setup code printed in the server console.</p>
              <input name="code" className="field font-mono" placeholder="setup code" aria-label="Setup code" required />
            </div>
            <div data-step="1" hidden={step !== 1} className="space-y-3">
              <input name="siteName" className="field" defaultValue="Savage" aria-label="Site name" required maxLength={30} />
              <input name="tagline" className="field" defaultValue="If you want to be savage" aria-label="Tagline" required maxLength={80} />
              <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="registrationOpen" defaultChecked className="accent-orange-500" /> Allow anyone to create an account</label>
            </div>
            <div data-step="2" hidden={step !== 2} className="space-y-3">
              <input name="handle" className="field" placeholder="admin handle" aria-label="Admin handle" required={step === 2} minLength={3} maxLength={20} pattern="[A-Za-z0-9_]+" />
              <input name="name" className="field" placeholder="display name (optional)" aria-label="Display name" maxLength={40} />
            </div>
            <div className="flex justify-between">
              <button type="button" className="ghost" disabled={step === 0} onClick={() => setStep(step - 1)}>← Back</button>
              {step < 2
                ? <button key="next" type="button" className="btn" onClick={next}>Continue</button>
                : <button key="finish" className="btn" disabled={pending}>Finish setup 🔥</button>}
            </div>
            {state.error && <p role="alert" className="text-sm text-red-400">{state.error}</p>}
          </form>
        )}
      </div>
    </section>
  );
}

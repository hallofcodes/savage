"use client";

import Link from "next/link";
import { useActionState } from "react";
import { signUp } from "@/app/actions";
import KeyCard from "./KeyCard";

export default function SignUpForm() {
  const [state, action, pending] = useActionState(signUp, {});

  if (state.key)
    return (
      <div className="space-y-4 text-center">
        <KeyCard secret={state.key} handle={state.handle!} />
        <Link href="/dashboard" className="ghost">
          I saved it, open my dashboard →
        </Link>
      </div>
    );

  return (
    <form action={action} className="space-y-3">
      <input
        name="handle"
        className="field"
        placeholder="handle (e.g. juan_dc)"
        aria-label="Handle"
        required
        minLength={3}
        maxLength={20}
        pattern="[A-Za-z0-9_]+"
      />
      <input
        name="name"
        className="field"
        placeholder="display name (optional)"
        aria-label="Display name"
        maxLength={40}
      />
      <button className="btn w-full" disabled={pending}>
        Create a Savage Account 🔥
      </button>
      {state.error && (
        <p role="alert" className="text-red-400">
          {state.error}
        </p>
      )}
    </form>
  );
}

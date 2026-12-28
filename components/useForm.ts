"use client";

import { startTransition, useActionState } from "react";
import type { State } from "@/app/actions";

/** Submits a server action without React's automatic form reset. */
export function useForm(action: (s: State, f: FormData) => Promise<State>) {
  const [state, run, pending] = useActionState(action, {});

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    startTransition(() => run(f));
  };

  return { state, pending, onSubmit, run };
}

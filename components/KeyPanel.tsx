"use client";

import { useState, useTransition } from "react";
import { newKey, signOut, type State } from "@/app/actions";
import KeyCard from "./KeyCard";

export default function KeyPanel() {
  const [result, setResult] = useState<State>({});
  const [pending, start] = useTransition();
  
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        <button
          className="ghost"
          disabled={pending}
          onClick={() => {
            if (
              confirm(
                "Replace your key? The old file stops working and other devices are signed out.",
              )
            ) {
              start(async () => setResult(await newKey()));
            }
          }}
        >
          Issue a new key
        </button>
        <form action={signOut}>
          <button className="ghost">Sign out</button>
        </form>
      </div>
      {result.key && <KeyCard secret={result.key} handle={result.handle!} />}
    </div>
  );
}

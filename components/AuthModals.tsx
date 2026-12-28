"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createContext, useContext, useEffect, useState } from "react";
import { signUp } from "@/app/actions";
import EnterForm from "./EnterForm";
import KeyCard from "./KeyCard";
import Modal from "./Modal";
import { useForm } from "./useForm";

type Kind = "signup" | "enter" | null;
const Ctx = createContext<(k: Kind) => void>(() => {});

function SignUp({ close }: { close: () => void }) {
  const { state, pending, onSubmit } = useForm(signUp);
  const router = useRouter();

  const leave = () => {
    if (
      !state.key ||
      confirm("Did you save your key? It cannot be shown again.")
    )
      close();
  };

  return (
    <Modal
      title={state.key ? "Save your key" : "Create a Savage Account"}
      onClose={leave}
    >
      {state.key ? (
        <div className="flex flex-col items-center gap-3">
          <KeyCard secret={state.key} handle={state.handle!} />
          <button
            className="ghost"
            onClick={() => {
              close();
              router.push("/dashboard");
            }}
          >
            I saved it, open my dashboard →
          </button>
        </div>
      ) : (
        <form onSubmit={onSubmit} className="space-y-3">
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
          {state.error && (
            <p role="alert" className="text-sm text-red-400">
              {state.error}
            </p>
          )}

          <input
            name="name"
            className="field"
            placeholder="display name (optional)"
            aria-label="Display name"
            maxLength={40}
          />
          <label className="flex items-start gap-2 text-sm text-neutral-400">
            <input
              type="checkbox"
              name="agree"
              required
              className="mt-1 accent-orange-500"
            />
            <span>
              I am 13 or older and accept the{" "}
              <Link href="/legal/terms" target="_blank" className="underline">
                Terms
              </Link>{" "}
              and{" "}
              <Link href="/legal/privacy" target="_blank" className="underline">
                Privacy Policy
              </Link>
              .
            </span>
          </label>
          <button className="btn w-full" disabled={pending}>
            Create account 🔥
          </button>
        </form>
      )}
    </Modal>
  );
}

/** Lives in the root layout, so the key stays on screen while the page behind re-renders. */
export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [kind, setKind] = useState<Kind>(null);
  const path = usePathname();

  useEffect(() => setKind(null), [path]);

  const close = () => setKind(null);

  return (
    <Ctx.Provider value={setKind}>
      {children}
      {kind === "signup" && <SignUp close={close} />}
      {kind === "enter" && (
        <Modal title="Show your key" onClose={close}>
          <EnterForm />
        </Modal>
      )}
    </Ctx.Provider>
  );
}

export function AuthButton({
  kind,
  className,
  children,
}: {
  kind: "signup" | "enter";
  className: string;
  children: React.ReactNode;
}) {
  const open = useContext(Ctx);

  return (
    <button type="button" className={className} onClick={() => open(kind)}>
      {children}
    </button>
  );
}

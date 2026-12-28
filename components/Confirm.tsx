"use client";

import { useState, useTransition } from "react";
import Modal from "./Modal";

/** A button that asks in a modal before running a server action. */
export default function Confirm({
  label,
  title,
  body,
  action,
  fields = {},
  className = "danger",
}: {
  label: string;
  title: string;
  body: string;
  className?: string;
  action: (f: FormData) => Promise<unknown>;
  fields?: Record<string, string>;
}) {
  const [open, setOpen] = useState(false);
  const [pending, start] = useTransition();

  return (
    <>
      <button type="button" className={className} onClick={() => setOpen(true)}>
        {label}
      </button>
      {open && (
        <Modal title={title} onClose={() => setOpen(false)}>
          <p className="text-neutral-300">{body}</p>
          <div className="mt-6 flex justify-end gap-2">
            <button
              type="button"
              className="ghost"
              onClick={() => setOpen(false)}
            >
              Cancel
            </button>
            <button
              type="button"
              className="btn"
              disabled={pending}
              onClick={() =>
                start(async () => {
                  const f = new FormData();
                  Object.entries(fields).forEach(([k, v]) => f.set(k, v));
                  await action(f);
                  setOpen(false);
                })
              }
            >
              {label}
            </button>
          </div>
        </Modal>
      )}
    </>
  );
}

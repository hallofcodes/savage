"use client";

import { useState } from "react";
import { addComment, report, sendMessage } from "@/app/actions";
import { cleanInline } from "@/lib/css";
import Modal from "./Modal";
import { useForm } from "./useForm";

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

function Done({ text, close }: { text: string; close: () => void }) {
  return (
    <div className="flex flex-col items-center gap-4 py-4 text-center">
      <p role="status">{text}</p>
      <button className="btn" onClick={close}>
        Done
      </button>
    </div>
  );
}

function Write({
  kind,
  id,
  close,
  refresh,
}: {
  kind: "message" | "comment";
  id: string;
  close: () => void;
  refresh: () => void;
}) {
  const isMessage = kind === "message";
  const { state, pending, onSubmit } = useForm(
    isMessage ? sendMessage : addComment,
  );
  const [body, setBody] = useState("");
  const [style, setStyle] = useState("");
  const max = isMessage ? 500 : 300;

  if (state.ok) return <Done text={state.ok} close={refresh} />;

  return (
    <form onSubmit={onSubmit} className="space-y-3">
      <input
        type="hidden"
        name={isMessage ? "handle" : "messageId"}
        value={id}
      />
      <textarea
        name="body"
        autoFocus
        required
        maxLength={max}
        rows={4}
        value={body}
        onChange={(e) => setBody(e.target.value)}
        placeholder="Say something savage…"
        aria-label="Your text"
        className="field"
      />
      <p className="text-right text-xs text-neutral-500">
        {body.length}/{max}
      </p>
      <div className="flex flex-wrap gap-2">
        {PRESETS.map(([label, css]) => (
          <button
            type="button"
            key={label}
            aria-pressed={style === css}
            className="ghost aria-pressed:border-orange-500 aria-pressed:bg-orange-500/20"
            onClick={() => setStyle(css)}
          >
            {label}
          </button>
        ))}
      </div>
      <details className="text-sm">
        <summary className="text-neutral-400">Edit the CSS yourself</summary>
        <textarea
          name="style"
          rows={3}
          maxLength={600}
          value={style}
          onChange={(e) => setStyle(e.target.value)}
          placeholder="color: gold; font-size: 20px;"
          aria-label="Your CSS"
          className="field mt-2 font-mono text-xs"
        />
      </details>
      <div
        className="sv-jail rounded-xl border border-neutral-800 p-3 break-words whitespace-pre-wrap"
        style={cleanInline(style)}
      >
        {body || "Preview"}
      </div>
      <button className="btn w-full" disabled={pending}>
        {isMessage ? "Send anonymously" : "Post comment"}
      </button>
      {state.error && (
        <p role="alert" className="text-sm text-red-400">
          {state.error}
        </p>
      )}
    </form>
  );
}

export function WriteButton({
  kind,
  id,
  title,
  className,
  children,
}: {
  kind: "message" | "comment";
  id: string;
  title: string;
  className: string;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button type="button" className={className} onClick={() => setOpen(true)}>
        {children}
      </button>
      {open && (
        <Modal title={title} onClose={() => setOpen(false)}>
          <Write
            kind={kind}
            id={id}
            close={() => setOpen(false)}
            refresh={() => {
              if (typeof window !== "undefined") {
                window.location.reload();
              }
            }}
          />
        </Modal>
      )}
    </>
  );
}

function ReportForm({
  messageId,
  commentId,
  close,
}: {
  messageId: string;
  commentId?: string;
  close: () => void;
}) {
  const { state, pending, onSubmit } = useForm(report);

  if (state.ok) return <Done text={state.ok} close={close} />;

  return (
    <form onSubmit={onSubmit} className="space-y-3">
      <input type="hidden" name="messageId" value={messageId} />
      <input type="hidden" name="commentId" value={commentId ?? ""} />
      <textarea
        name="reason"
        rows={3}
        maxLength={200}
        required
        placeholder="What is wrong with it?"
        aria-label="Reason"
        className="field"
      />
      <button className="btn w-full" disabled={pending}>
        Send report
      </button>
      {state.error && (
        <p role="alert" className="text-sm text-red-400">
          {state.error}
        </p>
      )}
    </form>
  );
}

export function ReportButton(props: { messageId: string; commentId?: string }) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        aria-label="Report"
        title="Report"
        onClick={() => setOpen(true)}
        className="shrink-0 px-1 text-xs opacity-40 hover:opacity-100"
      >
        ⚑
      </button>
      {open && (
        <Modal title="Report" onClose={() => setOpen(false)}>
          <ReportForm {...props} close={() => setOpen(false)} />
        </Modal>
      )}
    </>
  );
}

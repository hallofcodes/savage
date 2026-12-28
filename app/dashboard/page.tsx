import Link from "next/link";
import { moderate } from "@/app/actions";
import Confirm from "@/components/Confirm";
import { requireUser } from "@/lib/auth";
import { cleanInline } from "@/lib/css";
import { db } from "@/lib/db";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faGlobe, faLock, faMessage } from "@fortawesome/free-solid-svg-icons";
import { Suspense } from "react";

function Op({
  op,
  label,
  messageId,
  commentId,
}: {
  op: string;
  label: string;
  messageId: string;
  commentId?: string;
}) {
  return (
    <form action={moderate}>
      <input type="hidden" name="messageId" value={messageId} />
      {commentId && <input type="hidden" name="commentId" value={commentId} />}
      <button name="op" value={op} className="ghost">
        {label}
      </button>
    </form>
  );
}

const FILTERS: [string, string][] = [
  ["all", "All"],
  ["private", "Private"],
  ["published", "Published"],
];

export default function Inbox({
  searchParams,
}: {
  searchParams: Promise<{ show?: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[60vh] items-center justify-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-neutral-700 border-t-blue-500" />
        </div>
      }
    >
      <AuthenticatedInbox searchParams={searchParams} />
    </Suspense>
  );
}

async function AuthenticatedInbox({
  searchParams,
}: {
  searchParams: Promise<{ show?: string }>;
}) {
  const user = await requireUser();
  const show = (await searchParams).show ?? "all";
  const messages = await db.message.findMany({
    where: {
      userId: user.id,
      ...(show === "all" ? {} : { published: show === "published" }),
    },
    orderBy: { createdAt: "desc" },
    include: { comments: { orderBy: { createdAt: "asc" } } },
  });

  return (
    <div className="space-y-4">
      <div className="segment">
        {FILTERS.map(([id, label]) => (
          <Link
            key={id}
            href={`/dashboard?show=${id}`}
            aria-current={show === id ? "true" : undefined}
            className="rounded-full px-4 py-1 aria-[current=true]:bg-orange-500 aria-[current=true]:font-bold aria-[current=true]:text-neutral-950"
          >
            {label}
          </Link>
        ))}
      </div>

      {messages.length === 0 && (
        <p className="panel text-center text-neutral-400">
          Nothing here yet. Share your link.
        </p>
      )}

      {messages.map((m) => (
        <article key={m.id} className="panel flex flex-col gap-3">
          <div className="flex justify-between text-xs text-neutral-500">
            <span
              className={`${m.published ? "text-green-500" : "text-red-400"}`}
            >
              <FontAwesomeIcon
                icon={m.published ? faGlobe : faLock}
                className="mr-1"
              />
              {m.published ? "On your wall" : "Private"}
            </span>
            <time>
              {m.createdAt.toLocaleDateString("en", {
                month: "short",
                day: "numeric",
              })}
            </time>
          </div>
          <div
            className="sv-jail rounded-lg p-2 break-words whitespace-pre-wrap"
            style={cleanInline(m.style)}
          >
            {m.body}
          </div>
          <div className="flex flex-wrap gap-2">
            <Op
              op="publish"
              messageId={m.id}
              label={m.published ? "Unpublish" : "Publish"}
            />
            <Op
              op="lock"
              messageId={m.id}
              label={m.commentsOpen ? "Close comments" : "Open comments"}
            />
            <Confirm
              label="Delete"
              title="Delete message?"
              body="The message and its comments are removed for good."
              action={moderate}
              fields={{ op: "delete", messageId: m.id }}
            />
          </div>
          {m.comments.length > 0 && (
            <details className="group">
              <summary className="text-sm text-neutral-400 group-open:mb-3">
                <FontAwesomeIcon icon={faMessage} /> {m.comments.length} comment
                {m.comments.length === 1 ? "" : "s"}
              </summary>
              <div className="flex flex-col gap-2">
                {m.comments.map((c) => (
                  <div
                    key={c.id}
                    className="flex flex-col gap-2 rounded-xl bg-neutral-900 p-3 sm:flex-row sm:items-center"
                  >
                    <div
                      className={`sv-jail flex-1 rounded break-words ${c.hidden ? "opacity-40" : ""}`}
                      style={cleanInline(c.style)}
                    >
                      {c.body}
                    </div>
                    <div className="flex gap-2">
                      <Op
                        op="hideComment"
                        messageId={m.id}
                        commentId={c.id}
                        label={c.hidden ? "Unhide" : "Hide"}
                      />
                      <Confirm
                        label="Remove"
                        title="Remove comment?"
                        body="This cannot be undone."
                        action={moderate}
                        fields={{
                          op: "deleteComment",
                          messageId: m.id,
                          commentId: c.id,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </details>
          )}
        </article>
      ))}
    </div>
  );
}

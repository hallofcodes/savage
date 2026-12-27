import { redirect } from "next/navigation";
import { moderate } from "@/app/actions";
import KeyPanel from "@/components/KeyPanel";
import ShareLink from "@/components/ShareLink";
import StyleEditor from "@/components/StyleEditor";
import { cleanInline } from "@/lib/css";
import { currentUser } from "@/lib/store";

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

export default async function Dashboard() {
  const user = await currentUser();
  if (!user) redirect("/enter");
  return (
    <div className="mx-auto max-w-2xl space-y-8 px-4 pb-16">
      <h1 className="text-3xl font-black">Hey, {user.name} 🔥</h1>
      <ShareLink handle={user.handle} />

      <section className="space-y-3">
        <h2 className="text-xl font-bold">Inbox ({user.messages.length})</h2>
        {user.messages.length === 0 && (
          <p className="text-neutral-400">No messages yet. Share your link.</p>
        )}
        {user.messages.map((m) => (
          <article
            key={m.id}
            className="space-y-3 rounded-2xl border border-neutral-800 p-4"
          >
            <p className="text-xs text-neutral-500">
              {m.published ? "🟢 On your wall" : "🔒 Private"}
            </p>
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
              <Op op="delete" messageId={m.id} label="Delete" />
            </div>
            {m.comments.map((c) => (
              <div
                key={c.id}
                className="space-y-2 rounded-xl bg-neutral-900 p-3"
              >
                <div
                  className={`sv-jail rounded break-words ${c.hidden ? "opacity-40" : ""}`}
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
                  <Op
                    op="deleteComment"
                    messageId={m.id}
                    commentId={c.id}
                    label="Delete comment"
                  />
                </div>
              </div>
            ))}
          </article>
        ))}
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-bold">Customize your profile</h2>
        <StyleEditor
          user={{
            name: user.name,
            handle: user.handle,
            bio: user.bio,
            css: user.css,
          }}
        />
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-bold">Your key</h2>
        <KeyPanel />
      </section>
    </div>
  );
}

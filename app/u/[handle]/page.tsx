import { notFound } from "next/navigation";
import { addComment, sendMessage } from "@/app/actions";
import AnonForm from "@/components/AnonForm";
import Profile from "@/components/Profile";
import { cleanInline } from "@/lib/css";
import { db } from "@/lib/store";

export default async function Public({
  params,
}: {
  params: Promise<{ handle: string }>;
}) {
  const user = db.users.get((await params).handle.toLowerCase());
  if (!user) notFound();
  
  const wall = user.messages.filter((m) => m.published);
  
  return (
    <Profile
      css={user.css}
      name={user.name}
      handle={user.handle}
      bio={user.bio}
    >
      <div className="card send-box">
        <AnonForm
          action={sendMessage}
          hidden={{ handle: user.handle }}
          max={500}
          submit="Send anonymously"
          placeholder={`Say something savage to ${user.name}…`}
        />
      </div>
      {wall.length === 0 && (
        <p className="text-center opacity-60">Nothing published yet.</p>
      )}
      {wall.map((m) => (
        <article key={m.id} className="card space-y-3">
          <div
            className="message sv-jail rounded-lg p-2 break-words whitespace-pre-wrap"
            style={cleanInline(m.style)}
          >
            {m.body}
          </div>
          {m.comments
            .filter((c) => !c.hidden)
            .map((c) => (
              <div key={c.id} className="comment">
                <div
                  className="sv-jail rounded break-words whitespace-pre-wrap"
                  style={cleanInline(c.style)}
                >
                  {c.body}
                </div>
              </div>
            ))}
          {m.commentsOpen ? (
            <AnonForm
              action={addComment}
              hidden={{ handle: user.handle, messageId: m.id }}
              max={300}
              submit="Comment"
              placeholder="Add an anonymous comment…"
            />
          ) : (
            <p className="text-sm opacity-60">Comments are closed.</p>
          )}
        </article>
      ))}
    </Profile>
  );
}

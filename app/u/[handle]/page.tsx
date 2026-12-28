import { notFound } from "next/navigation";
import { ReportButton, WriteButton } from "@/components/Composer";
import Profile from "@/components/Profile";
import { requireSetup } from "@/lib/auth";
import { cleanInline } from "@/lib/css";
import { db } from "@/lib/db";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faMessage } from "@fortawesome/free-solid-svg-icons";
import { pageMetadata } from "@/lib/pages";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ handle: string }>;
}) {
  const { handle } = await params;
  return pageMetadata(`/u/${handle.toLowerCase()}`);
}

export default async function Public({
  params,
}: {
  params: Promise<{ handle: string }>;
}) {
  await requireSetup();
  const user = await db.user.findUnique({
    where: { handle: (await params).handle.toLowerCase() },
    include: {
      messages: {
        where: { published: true },
        orderBy: { createdAt: "desc" },
        take: 50,
        include: {
          comments: { where: { hidden: false }, orderBy: { createdAt: "asc" } },
        },
      },
    },
  });

  if (!user || user.suspended) notFound();

  return (
    <Profile
      css={user.css}
      name={user.name}
      handle={user.handle}
      bio={user.bio}
    >
      <div className="send-box card flex flex-col items-center gap-3 text-center">
        <p>Got something to say? {user.name} won’t know it was you.</p>
        <WriteButton
          kind="message"
          id={user.handle}
          title={`Message ${user.name}`}
          className="button"
        >
          🔥 Send anonymous message
        </WriteButton>
      </div>
      {user.messages.length === 0 && (
        <p className="text-center opacity-60">Nothing published yet.</p>
      )}
      {user.messages.map((m) => (
        <article key={m.id} className="card flex flex-col gap-3">
          <div className="flex items-start gap-2">
            <div
              className="message sv-jail flex-1 rounded-lg p-2 break-words whitespace-pre-wrap"
              style={cleanInline(m.style)}
            >
              {m.body}
            </div>
            <ReportButton messageId={m.id} />
          </div>
          {m.comments.map((c) => (
            <div key={c.id} className="comment flex items-start gap-2">
              <div
                className="sv-jail flex-1 rounded break-words whitespace-pre-wrap"
                style={cleanInline(c.style)}
              >
                {c.body}
              </div>
              <ReportButton messageId={m.id} commentId={c.id} />
            </div>
          ))}
          <div className="flex items-center justify-between gap-2">
            <span className="text-sm opacity-60">
              <FontAwesomeIcon icon={faMessage} /> {m.comments.length}
            </span>
            {m.commentsOpen ? (
              <WriteButton
                kind="comment"
                id={m.id}
                title="Anonymous comment"
                className="button"
              >
                Comment
              </WriteButton>
            ) : (
              <span className="text-sm opacity-60">Comments closed</span>
            )}
          </div>
        </article>
      ))}
    </Profile>
  );
}

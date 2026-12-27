import { cleanSheet } from "@/lib/css";

/** The themed area: used by the public page and by the live preview. */
export default function Profile({ css, name, handle, bio, children }: {
  css: string; name: string; handle: string; bio: string; children?: React.ReactNode;
}) {
  return (
    <div className="sv-jail">
      <style>{cleanSheet(css).css}</style>
      <div className="sv-theme">
        <div className="mx-auto max-w-xl space-y-4">
          <div className="profile text-center">
            <div className="avatar">🔥</div>
            <h1 className="name break-words">{name}</h1>
            <p className="handle">@{handle}</p>
            {bio && <p className="bio mt-2 break-words">{bio}</p>}
          </div>
          {children}
        </div>
      </div>
    </div>
  );
}

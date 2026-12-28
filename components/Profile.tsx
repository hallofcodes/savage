import { cleanSheet } from "@/lib/css";

/** The themed area: used by the public page and by the live preview. */
export default function Profile({
  css,
  name,
  handle,
  bio,
  children,
}: {
  css: string;
  name: string;
  handle: string;
  bio: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="sv-jail">
      <style>{cleanSheet(css).css}</style>
      <div className="sv-theme">
        <div className="mx-auto max-w-3xl space-y-5">
          <div className="profile flex flex-col items-center text-center">
            <div className="avatar">🔥</div>
            <h1 className="name max-w-full break-words">{name}</h1>
            <p className="handle">@{handle}</p>
            {bio && <p className="bio mt-2 max-w-full break-words">{bio}</p>}
          </div>
          {children}
        </div>
      </div>
    </div>
  );
}

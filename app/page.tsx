import Link from "next/link";
import { AuthButton } from "@/components/AuthModals";
import ShareLink from "@/components/ShareLink";
import { currentUser, requireSetup } from "@/lib/auth";
import { db } from "@/lib/db";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faEyeSlash, faKey } from "@fortawesome/free-solid-svg-icons";
import { faCss3Alt } from "@fortawesome/free-brands-svg-icons";
import { IconProp } from "@fortawesome/fontawesome-svg-core";
import { pageMetadata } from "@/lib/pages";
import { Suspense } from "react";

export const metadata = pageMetadata("/");

export default function Home() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[60vh] items-center justify-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-neutral-700 border-t-blue-500" />
        </div>
      }
    >
      <AuthenticatedHome />
    </Suspense>
  );
}

async function AuthenticatedHome() {
  const settings = await requireSetup();
  const user = await currentUser();
  const waiting = user
    ? await db.message.count({ where: { userId: user.id, published: false } })
    : 0;
  const features: [IconProp, string, string][] = [
    [
      faEyeSlash,
      "Anonymous",
      "Nobody signs their name. You decide what goes public.",
    ],
    [
      faKey,
      "Your QR is your key",
      "No email, no password. One image gets you back in.",
    ],
    [faCss3Alt, "Style it", "Theme your page and messages with your own CSS."],
  ];

  return (
    <div className="wrap py-16">
      <section className="flex flex-col items-center gap-5 text-center">
        <div className="text-7xl">🔥</div>
        <h1 className="max-w-3xl bg-gradient-to-r from-orange-500 to-amber-300 bg-clip-text pb-2 text-5xl font-black text-transparent sm:text-6xl">
          {settings.tagline}
        </h1>
        {user ? (
          <div className="flex w-full max-w-md flex-col gap-3">
            <p className="text-neutral-400">
              Welcome back, <b className="text-neutral-100">{user.name}</b>.
            </p>
            <ShareLink handle={user.handle} />
            <Link href="/dashboard" className="btn">
              Open my inbox
            </Link>
          </div>
        ) : (
          <div className="flex flex-wrap justify-center gap-3">
            {settings.registrationOpen ? (
              <AuthButton kind="signup" className="btn text-lg">
                Create a Savage Account
              </AuthButton>
            ) : (
              <p className="w-full text-neutral-400">
                Sign-ups are closed right now.
              </p>
            )}
            <AuthButton kind="enter" className="ghost !px-6 !text-base">
              I have a key
            </AuthButton>
          </div>
        )}
      </section>

      <section className="mt-20 flex flex-col gap-4 md:flex-row">
        {features.map(([icon, title, body]) => (
          <div
            key={title}
            className="panel group flex-1 transition hover:-translate-y-1 hover:border-orange-500/60"
          >
            <div className="text-3xl">
              <FontAwesomeIcon icon={icon} />
            </div>
            <h2 className="mt-3 font-black">{title}</h2>
            <p className="mt-1 text-sm text-neutral-400">{body}</p>
          </div>
        ))}
      </section>
    </div>
  );
}

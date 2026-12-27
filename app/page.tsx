import Link from "next/link";

export default function Home() {
  return (
    <section className="mx-auto max-w-2xl px-4 py-20 text-center">
      <div className="text-8xl">🔥</div>
      <h1 className="mt-6 text-5xl font-black sm:text-6xl">
        If you want to be{" "}
        <span className="bg-gradient-to-r from-orange-500 to-amber-300 bg-clip-text text-transparent">
          savage
        </span>
      </h1>
      <p className="mt-4 text-neutral-400">
        Anonymous messages. No email, no password. Your QR code is your key.
      </p>
      <Link href="/create" className="btn mt-10 text-lg">
        Create a Savage Account
      </Link>
      <p className="mt-4 text-sm">
        <Link href="/enter" className="text-neutral-400 underline">
          I already have a key
        </Link>
      </p>
    </section>
  );
}

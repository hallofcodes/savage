import "./globals.css";
import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Savage 🔥",
  description: "If you want to be savage",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <header className="mx-auto flex max-w-2xl items-center justify-between p-4">
          <Link href="/" className="text-xl font-black tracking-tight">
            🔥 Savage
          </Link>
          <nav className="flex gap-2">
            <Link href="/enter" className="ghost">
              Enter
            </Link>
            <Link href="/dashboard" className="ghost">
              Dashboard
            </Link>
          </nav>
        </header>
        <main>{children}</main>
      </body>
    </html>
  );
}

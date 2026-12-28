import "./globals.css";
import Link from "next/link";
import type { Metadata } from "next";
import { AuthButton, AuthProvider } from "@/components/AuthModals";
import ProfileMenu from "@/components/ProfileMenu";
import { currentUser, findSettings } from "@/lib/auth";
import { config } from "@fortawesome/fontawesome-svg-core";
import "@fortawesome/fontawesome-svg-core/styles.css";
import { Maven_Pro, Sora } from "next/font/google";

config.autoAddCss = false;

export const instant = false;

const mavenPro = Maven_Pro({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-body",
});

const sora = Sora({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-heading",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://savage.hallofcodes.org"),
  title: "Savage 🔥",
  description: "If you want to be savage",
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [user, settings] = await Promise.all([currentUser(), findSettings()]);
  const site = settings?.siteName ?? "Savage";

  return (
    <html
      lang="en"
      className={`${mavenPro.variable} ${sora.variable}`}
      data-scroll-behavior="smooth"
      suppressHydrationWarning
    >
      <head>
        <meta name="hostname" content="savage.hallofcodes.org" />
      </head>
      <body className="flex min-h-screen flex-col">
        <AuthProvider>
          <header className="sticky top-0 z-40 border-b border-neutral-900 bg-neutral-950/80 backdrop-blur">
            <div className="wrap flex h-16 items-center justify-between gap-3">
              <Link
                href="/"
                className="truncate text-xl font-black tracking-tight"
              >
                {site}
              </Link>
              {user ? (
                <ProfileMenu
                  handle={user.handle}
                  name={user.name}
                  admin={user.role === "admin"}
                />
              ) : (
                settings && (
                  <nav className="flex items-center gap-2">
                    <AuthButton kind="enter" className="ghost">
                      Enter
                    </AuthButton>
                    {settings.registrationOpen && (
                      <AuthButton kind="signup" className="btn !py-1.5 text-sm">
                        Join
                      </AuthButton>
                    )}
                  </nav>
                )
              )}
            </div>
          </header>
          <main className="flex-1">{children}</main>
          <footer className="border-t border-neutral-900">
            <div className="wrap flex flex-col items-center justify-between gap-3 py-6 text-sm text-neutral-500 sm:flex-row">
              <p>
                &copy; {new Date().getFullYear()} {site}. All Rights Reserved
              </p>
              <nav className="flex flex-wrap justify-center gap-5">
                <Link href="/legal/terms" className="hover:text-orange-400">
                  Terms of Use
                </Link>
                <Link href="/legal/privacy" className="hover:text-orange-400">
                  Privacy Policy
                </Link>
                <Link
                  href="/legal/guidelines"
                  className="hover:text-orange-400"
                >
                  Community Guidelines
                </Link>
              </nav>
            </div>

            <div className="py-3 text-center text-xs text-neutral-500">
              Brought to you by{" "}
              <a
                href="https://www.hallofcodes.org"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-orange-400 transition-colors"
              >
                www.hallofcodes.org
              </a>
            </div>
          </footer>
        </AuthProvider>

        <script
          src="https://app.aiskillhub.dev/widget.js"
          data-widget="wgt_0rksqrxdfccms34sj7f30mse"
          async
        ></script>
      </body>
    </html>
  );
}

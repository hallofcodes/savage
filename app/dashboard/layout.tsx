import ShareLink from "@/components/ShareLink";
import Tabs from "@/components/Tabs";
import { requireSetup, requireUser } from "@/lib/auth";
import { faCss3Alt } from "@fortawesome/free-brands-svg-icons";
import { faInbox, faKey } from "@fortawesome/free-solid-svg-icons";
import { Suspense } from "react";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[60vh] items-center justify-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-neutral-700 border-t-blue-500" />
        </div>
      }
    >
      <AuthenticatedDashboardLayout children={children} />
    </Suspense>
  );
}

async function AuthenticatedDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await requireSetup();
  const user = await requireUser();

  return (
    <div className="wrap space-y-6 py-8">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <h1 className="text-3xl font-black">Hey, {user.name}</h1>
        <ShareLink handle={user.handle} />
      </div>

      <div className="flex flex-col gap-6 md:flex-row">
        <Tabs
          label="Dashboard"
          items={[
            ["/dashboard", "Inbox", faInbox],
            ["/dashboard/appearance", "Appearance", faCss3Alt],
            ["/dashboard/key", "My key", faKey],
          ]}
        />
        <div className="min-w-0 flex-1">{children}</div>
      </div>
    </div>
  );
}

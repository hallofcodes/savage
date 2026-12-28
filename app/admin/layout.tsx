import Tabs from "@/components/Tabs";
import { requireAdmin, requireSetup } from "@/lib/auth";
import {
  faDashboard,
  faFlag,
  faLegal,
  faUsers,
} from "@fortawesome/free-solid-svg-icons";
import { Suspense } from "react";

export default function AdminLayout({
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
      <AuthenticatedAdminLayout children={children} />
    </Suspense>
  );
}

async function AuthenticatedAdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await requireSetup();
  await requireAdmin();

  return (
    <div className="wrap space-y-6 py-8">
      <h1 className="text-3xl font-black">Admin Dashboard</h1>
      <div className="flex flex-col gap-6 md:flex-row">
        <Tabs
          label="Admin"
          items={[
            ["/admin", "Overview", faDashboard],
            ["/admin/users", "Users", faUsers],
            ["/admin/reports", "Reports", faFlag],
            ["/admin/pages", "Legal pages", faLegal],
          ]}
        />
        <div className="min-w-0 flex-1">{children}</div>
      </div>
    </div>
  );
}

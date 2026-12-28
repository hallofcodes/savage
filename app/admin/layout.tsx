import Tabs from "@/components/Tabs";
import { requireAdmin, requireSetup } from "@/lib/auth";
import {
  faDashboard,
  faFlag,
  faLegal,
  faUsers,
} from "@fortawesome/free-solid-svg-icons";

export default async function AdminLayout({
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

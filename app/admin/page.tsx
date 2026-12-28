import { SettingsForm } from "@/components/AdminForms";
import { requireAdmin, requireSetup } from "@/lib/auth";
import { db } from "@/lib/db";
import { Suspense } from "react";

export default function Overview() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[60vh] items-center justify-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-neutral-700 border-t-blue-500" />
        </div>
      }
    >
      <AuthenticatedOverview />
    </Suspense>
  );
}

async function AuthenticatedOverview() {
  await requireAdmin();
  const s = await requireSetup();
  const [users, messages, comments, reports] = await Promise.all([
    db.user.count(),
    db.message.count(),
    db.comment.count(),
    db.report.count(),
  ]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-3">
        {Object.entries({
          Users: users,
          Messages: messages,
          Comments: comments,
          "Open reports": reports,
        }).map(([label, n]) => (
          <div key={label} className="panel min-w-36 flex-1">
            <p className="text-3xl font-black">{n}</p>
            <p className="text-sm text-neutral-400">{label}</p>
          </div>
        ))}
      </div>

      <SettingsForm
        s={{
          siteName: s.siteName,
          tagline: s.tagline,
          registrationOpen: s.registrationOpen,
        }}
      />
    </div>
  );
}

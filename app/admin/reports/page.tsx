import { adminAction } from "@/app/actions";
import Confirm from "@/components/Confirm";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { Suspense } from "react";

export default function Reports() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[60vh] items-center justify-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-neutral-700 border-t-blue-500" />
        </div>
      }
    >
      <AuthenticatedReports />
    </Suspense>
  );
}

async function AuthenticatedReports() {
  await requireAdmin();

  const reports = await db.report.findMany({
    orderBy: { createdAt: "desc" },
    take: 100,
    include: { comment: true, message: { include: { user: true } } },
  });
  if (!reports.length)
    return (
      <p className="panel text-center text-neutral-400">No open reports</p>
    );

  return (
    <div className="space-y-3">
      {reports.map((r) => (
        <article key={r.id} className="panel space-y-3">
          <p className="text-xs text-neutral-500">
            {r.comment ? "Comment" : "Message"} on @{r.message.user.handle}
          </p>
          <p className="rounded-xl bg-neutral-900 p-3 break-words">
            {r.comment?.body ?? r.message.body}
          </p>
          <p className="text-sm break-words text-amber-300">
            Reason: {r.reason}
          </p>
          <div className="flex gap-2">
            <Confirm
              label="Remove content"
              title="Remove this content?"
              body="It is deleted for good."
              action={adminAction}
              fields={{ op: "removeReported", id: r.id }}
            />
            <Confirm
              className="ghost"
              label="Dismiss"
              title="Dismiss report?"
              body="The content stays up."
              action={adminAction}
              fields={{ op: "dismiss", id: r.id }}
            />
          </div>
        </article>
      ))}
    </div>
  );
}

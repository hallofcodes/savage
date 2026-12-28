import Link from "next/link";
import { adminAction } from "@/app/actions";
import Confirm from "@/components/Confirm";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { Suspense } from "react";

export default function Users() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[60vh] items-center justify-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-neutral-700 border-t-blue-500" />
        </div>
      }
    >
      <AuthenticatedUsers />
    </Suspense>
  );
}

async function AuthenticatedUsers() {
  await requireAdmin();
  const users = await db.user.findMany({
    orderBy: { createdAt: "desc" },
    take: 200,
    include: { _count: { select: { messages: true } } },
  });

  return (
    <ul className="panel divide-y divide-neutral-800">
      {users.map((u) => (
        <li
          key={u.id}
          className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
        >
          <div>
            <Link
              href={`/u/${u.handle}`}
              className="font-bold hover:text-orange-400"
            >
              @{u.handle}
            </Link>
            <p className="text-xs text-neutral-500">
              {u._count.messages} messages · {u.role}
              {u.suspended && " · suspended"}
            </p>
          </div>
          {u.role !== "admin" && (
            <div className="flex gap-2">
              <Confirm
                className="ghost"
                label={u.suspended ? "Restore" : "Suspend"}
                title={`${u.suspended ? "Restore" : "Suspend"} @${u.handle}?`}
                body={
                  u.suspended
                    ? "Their page and key work again."
                    : "Their page is hidden and they are signed out."
                }
                action={adminAction}
                fields={{ op: u.suspended ? "restore" : "suspend", id: u.id }}
              />
              <Confirm
                label="Delete"
                title={`Delete @${u.handle}?`}
                body="Their account and all content are removed for good."
                action={adminAction}
                fields={{ op: "deleteUser", id: u.id }}
              />
            </div>
          )}
        </li>
      ))}
    </ul>
  );
}

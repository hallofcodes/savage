import { PagesForm } from "@/components/AdminForms";
import { requireAdmin, requireSetup } from "@/lib/auth";
import { Suspense } from "react";

export default function Pages() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[60vh] items-center justify-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-neutral-700 border-t-blue-500" />
        </div>
      }
    >
      <AuthenticatedPages />
    </Suspense>
  );
}

async function AuthenticatedPages() {
  await requireAdmin();
  const s = await requireSetup();

  return (
    <PagesForm
      s={{ terms: s.terms, privacy: s.privacy, guidelines: s.guidelines }}
    />
  );
}

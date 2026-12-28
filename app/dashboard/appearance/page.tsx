import StyleEditor from "@/components/StyleEditor";
import { requireUser } from "@/lib/auth";
import { Suspense } from "react";

export default function Appearance() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[60vh] items-center justify-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-neutral-700 border-t-blue-500" />
        </div>
      }
    >
      <AuthenticatedAppearance />
    </Suspense>
  );
}

async function AuthenticatedAppearance() {
  const u = await requireUser();

  return (
    <StyleEditor
      user={{ name: u.name, handle: u.handle, bio: u.bio, css: u.css }}
    />
  );
}

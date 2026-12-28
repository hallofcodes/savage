import { PagesForm } from "@/components/AdminForms";
import { requireAdmin, requireSetup } from "@/lib/auth";

export default async function Pages() {
  await requireAdmin();
  const s = await requireSetup();

  return (
    <PagesForm
      s={{ terms: s.terms, privacy: s.privacy, guidelines: s.guidelines }}
    />
  );
}

import EnterForm from "@/components/EnterForm";
import { requireSetup } from "@/lib/auth";

export default async function Enter() {
  await requireSetup();

  return (
    <section className="mx-auto max-w-md px-4 py-16">
      <h1 className="mb-6 text-center text-3xl font-black">Show your key</h1>
      <EnterForm />
    </section>
  );
}

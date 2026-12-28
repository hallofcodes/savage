import { deleteAccount } from "@/app/actions";
import Confirm from "@/components/Confirm";
import KeyPanel from "@/components/KeyPanel";
import { requireUser } from "@/lib/auth";

export default async function Key() {
  const user = await requireUser();

  return (
    <div className="space-y-4">
      <section className="panel space-y-3">
        <h2 className="font-black">Your QR key</h2>
        <p className="text-sm text-neutral-400">
          You stay signed in on this device. Keep the QR image somewhere safe to
          get in elsewhere. For security it cannot be shown again, but you can
          replace it.
        </p>
        <KeyPanel />
      </section>

      {user.role !== "admin" && (
        <section className="panel space-y-3 border-red-900/60">
          <h2 className="font-black text-red-400">Danger zone</h2>
          <Confirm
            label="Delete my account"
            title="Delete account?"
            body="Your page, messages and comments are removed for good."
            action={deleteAccount}
          />
        </section>
      )}
    </div>
  );
}

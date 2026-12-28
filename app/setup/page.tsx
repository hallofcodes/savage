import SetupWizard from "@/components/SetupWizard";
import { findSettings, setupCode } from "@/lib/auth";

export default async function Setup() {
  const done = Boolean(await findSettings());
  if (!done) setupCode(); // prints the code to the server console

  return <SetupWizard done={done} />;
}

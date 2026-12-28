import StyleEditor from "@/components/StyleEditor";
import { requireUser } from "@/lib/auth";

export default async function Appearance() {
  const u = await requireUser();

  return (
    <StyleEditor
      user={{ name: u.name, handle: u.handle, bio: u.bio, css: u.css }}
    />
  );
}

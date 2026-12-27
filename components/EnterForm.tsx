"use client";

import { startTransition, useActionState, useEffect, useState } from "react";
import jsQR from "jsqr";
import { signIn } from "@/app/actions";

const keyFrom = (s: string) => s.trim().split("#k=").pop()!;

async function decode(file: File) {
  const img = await createImageBitmap(file);
  const scale = Math.min(1, 1600 / Math.max(img.width, img.height));
  const c = document.createElement("canvas");
  c.width = img.width * scale;
  c.height = img.height * scale;
  const x = c.getContext("2d")!;
  x.drawImage(img, 0, 0, c.width, c.height);
  const data = x.getImageData(0, 0, c.width, c.height);
  return jsQR(data.data, data.width, data.height)?.data;
}

export default function EnterForm() {
  const [state, action, pending] = useActionState(signIn, {});
  const [scanned, setScanned] = useState("");
  const [fileError, setFileError] = useState("");

  const submit = (key: string) => {
    const f = new FormData();
    f.set("key", key);
    startTransition(() => action(f));
  };

  // Arrived by scanning with a phone camera. Ask before signing in.
  useEffect(() => {
    if (location.hash.startsWith("#k=")) {
      setScanned(location.hash.slice(3));
      history.replaceState(null, "", "/enter");
    }
  }, []);

  return (
    <div className="space-y-6">
      {scanned && (
        <button
          className="btn w-full"
          disabled={pending}
          onClick={() => submit(scanned)}
        >
          Enter with scanned key 🔥
        </button>
      )}
      <label className="block cursor-pointer rounded-2xl border-2 border-dashed border-neutral-700 p-8 text-center hover:border-orange-500">
        <span className="text-3xl">📁</span>
        <span className="mt-2 block font-bold">Upload your key file</span>
        <input
          type="file"
          accept="image/*"
          className="sr-only"
          onChange={async (e) => {
            const file = e.target.files?.[0];
            e.target.value = "";
            if (!file) return;
            setFileError("");
            const data = await decode(file).catch(() => undefined);
            if (data) submit(keyFrom(data));
            else setFileError("No QR code found in that image.");
          }}
        />
      </label>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          submit(keyFrom(String(new FormData(e.currentTarget).get("key"))));
        }}
        className="flex gap-2"
      >
        <input
          name="key"
          type="password"
          className="field"
          placeholder="or paste your key link"
          aria-label="Key"
          required
        />
        <button className="btn" disabled={pending}>
          Enter
        </button>
      </form>
      <p role="alert" className="text-center text-red-400">
        {fileError || state.error}
      </p>
    </div>
  );
}

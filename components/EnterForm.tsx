"use client";

import { startTransition, useEffect, useState } from "react";
import jsQR from "jsqr";
import { signIn } from "@/app/actions";
import { useForm } from "./useForm";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faFile } from "@fortawesome/free-solid-svg-icons";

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
  const { state, pending, run } = useForm(signIn);
  const [scanned, setScanned] = useState("");
  const [fileError, setFileError] = useState("");
  const [over, setOver] = useState(false);

  const submit = (key: string) => {
    const f = new FormData();
    f.set("key", key);
    startTransition(() => run(f));
  };

  const read = async (file?: File) => {
    if (!file) return;
    setFileError("");
    const data = await decode(file).catch(() => undefined);
    if (data) submit(keyFrom(data));
    else setFileError("No QR code found in that image.");
  };

  // Arrived by scanning with a phone camera. Ask before signing in.
  useEffect(() => {
    if (location.hash.startsWith("#k=")) {
      setScanned(location.hash.slice(3));
      history.replaceState(null, "", "/enter");
    }
  }, []);

  return (
    <div className="space-y-4">
      {scanned && (
        <button
          className="btn w-full"
          disabled={pending}
          onClick={() => submit(scanned)}
        >
          Enter with scanned key 🔥
        </button>
      )}
      <label
        onDragOver={(e) => {
          e.preventDefault();
          setOver(true);
        }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setOver(false);
          read(e.dataTransfer.files[0]);
        }}
        className={`flex cursor-pointer flex-col items-center gap-2 rounded-2xl border-2 border-dashed p-8 transition hover:border-orange-500 focus-within:border-orange-500 ${over ? "border-orange-500 bg-orange-500/10" : "border-neutral-700"}`}
      >
        <span className="text-4xl">
          <FontAwesomeIcon icon={faFile} />
        </span>
        <span className="font-bold">Drop or choose your key file</span>
        <input
          type="file"
          accept="image/*"
          className="sr-only"
          onChange={(e) => {
            read(e.target.files?.[0]);
            e.target.value = "";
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
          type="text"
          className="field"
          placeholder="or paste your key link"
          aria-label="Key"
          required
        />
        <button className="btn" disabled={pending}>
          Enter
        </button>
      </form>
      <p role="alert" className="text-center text-sm text-red-400">
        {fileError || state.error}
      </p>
    </div>
  );
}

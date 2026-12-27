"use client";

import { useEffect, useRef, useState } from "react";
import QRCode from "qrcode";

async function drawCard(secret: string, handle: string) {
  // The key sits after "#", so a phone camera can open it without it reaching server logs.
  const qr = document.createElement("canvas");
  await QRCode.toCanvas(qr, `${location.origin}/enter#k=${secret}`, {
    width: 520,
    margin: 2,
  });
  const c = document.createElement("canvas");
  c.width = 600;
  c.height = 800;
  const x = c.getContext("2d")!;
  x.fillStyle = "#140a05";
  x.fillRect(0, 0, 600, 800);
  x.textAlign = "center";
  x.fillStyle = "#ff7a1a";
  x.font = "900 56px sans-serif";
  x.fillText("🔥 SAVAGE", 300, 90);
  x.fillStyle = "#fff";
  x.font = "28px sans-serif";
  x.fillText(`@${handle}`, 300, 140);
  x.drawImage(qr, 40, 170, 520, 520);
  x.fillStyle = "#ffc21a";
  x.font = "bold 24px sans-serif";
  x.fillText("This is your key. Do not share it.", 300, 745);
  return c.toDataURL("image/png");
}

export default function KeyCard({
  secret,
  handle,
}: {
  secret: string;
  handle: string;
}) {
  const [url, setUrl] = useState("");
  const link = useRef<HTMLAnchorElement>(null);
  const downloaded = useRef("");

  useEffect(() => {
    drawCard(secret, handle).then(setUrl);
  }, [secret, handle]);
  useEffect(() => {
    if (url && downloaded.current !== url) {
      downloaded.current = url;
      link.current?.click();
    }
  }, [url]);

  if (!url) return <p>Forging your key…</p>;
  
  return (
    <div className="space-y-4 text-center">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={url}
        alt="Your Savage key QR code"
        className="mx-auto w-64 rounded-2xl"
      />
      <a
        ref={link}
        href={url}
        download={`savage-key-${handle}.png`}
        className="btn"
      >
        Download key
      </a>
      <p className="text-sm text-amber-300">
        Save this file. It is the only way back in, and it is shown only once.
      </p>
    </div>
  );
}

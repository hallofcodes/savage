"use client";

import { useState } from "react";
import { newKey, type State } from "@/app/actions";
import Confirm from "./Confirm";
import KeyCard from "./KeyCard";
import Modal from "./Modal";

export default function KeyPanel() {
  const [result, setResult] = useState<State>({});

  return (
    <>
      <Confirm
        className="btn"
        label="Issue a new key"
        title="Replace your key?"
        body="Your old QR file stops working and other devices are signed out."
        action={async () => setResult(await newKey())}
      />
      {result.key && (
        <Modal
          title="Save your new key"
          onClose={() => {
            if (confirm("Did you save your key? It cannot be shown again."))
              setResult({});
          }}
        >
          <div className="flex flex-col items-center gap-3">
            <KeyCard secret={result.key} handle={result.handle!} />
          </div>
        </Modal>
      )}
    </>
  );
}

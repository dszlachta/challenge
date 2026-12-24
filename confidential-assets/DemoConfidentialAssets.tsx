import { useState } from "react";
import { demoCusdcBalance } from "../demo-data";
import { wait } from "../helpers/wait";
import { hiddenBalance } from "../tokens/usdc";
import { Card } from "../ui/Card";
import { PrimaryButton } from "../ui/PrimaryButton";
import { ShieldIcon } from "../ui/ShieldIcon";

export function DemoConfidentialAssets({ onUnshield }: { onUnshield: () => void }) {
  const [balance, setBalance] = useState(hiddenBalance);
  const [busy, setBusy] = useState(false);
  const revealed = balance !== hiddenBalance;

  function seeBalance() {
    setBalance(demoCusdcBalance);
  }

  async function unshield() {
    setBusy(true);
    await wait(900);
    onUnshield();
  }

  return (
    <Card className="mt-4 px-4 py-4">
      <h2 className="text-[17px] text-white">Confidential Assets</h2>
      <div className="mt-4 flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <ShieldIcon />
          <p className="truncate text-[17px] text-white">{balance} cUSDC</p>
        </div>
        <div className="flex shrink-0 flex-col items-end gap-2">
          {revealed ? null : (
            <PrimaryButton size="sm" onClick={seeBalance}>
              See Balance
            </PrimaryButton>
          )}
          <button
            type="button"
            disabled={busy}
            className="rounded-full bg-pill-active px-3.5 py-2 text-[14px] text-white disabled:opacity-40"
            onClick={() => {
              void unshield();
            }}
          >
            {busy ? "Unshielding" : "Unshield"}
          </button>
        </div>
      </div>
    </Card>
  );
}

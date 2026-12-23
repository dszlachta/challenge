import { useState } from "react";
import { hiddenBalance } from "../tokens/usdc";
import { demoCusdcBalance } from "../demo-data";
import { Card } from "../ui/Card";
import { PrimaryButton } from "../ui/PrimaryButton";
import { ShieldIcon } from "../ui/ShieldIcon";

export function DemoConfidentialAssets() {
  const [balance, setBalance] = useState(hiddenBalance);
  const revealed = balance !== hiddenBalance;

  function seeBalance() {
    setBalance(demoCusdcBalance);
  }

  return (
    <Card className="mt-4 px-4 py-4">
      <h2 className="text-[17px] text-white">Confidential Assets</h2>
      <div className="mt-4 flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <ShieldIcon />
          <p className="truncate text-[17px] text-white">{balance} cUSDC</p>
        </div>
        {revealed ? null : (
          <PrimaryButton size="sm" onClick={seeBalance}>
            See Balance
          </PrimaryButton>
        )}
      </div>
    </Card>
  );
}

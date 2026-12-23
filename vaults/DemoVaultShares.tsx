import { useState } from "react";
import { hiddenBalance } from "../tokens/usdc";
import { demoShareBalance } from "../demo-data";
import { PrimaryButton } from "../ui/PrimaryButton";
import { ShareIcon } from "../ui/ShareIcon";

export function DemoVaultShares() {
  const [shares, setShares] = useState(hiddenBalance);
  const revealed = shares !== hiddenBalance;

  function seeShares() {
    setShares(demoShareBalance);
  }

  return (
    <section className="mt-4 rounded-[22px] bg-[#2a241c] px-5 py-5">
      <div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <ShareIcon />
          <p className="truncate text-[17px] text-white">Shares: {shares}</p>
        </div>
        {revealed ? null : (
          <PrimaryButton size="sm" onClick={seeShares}>
            See Shares
          </PrimaryButton>
        )}
      </div>
    </section>
  );
}

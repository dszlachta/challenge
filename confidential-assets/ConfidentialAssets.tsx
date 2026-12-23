import { useConfidentialBalance, useGrantPermit, useHasPermit } from "@zama-fhe/react-sdk";
import { useMemo, useState } from "react";
import { useCusdcAddress } from "../tokens/cusdc";
import { hiddenBalance, usdcDecimals } from "../tokens/usdc";
import { formatTokenAmount } from "../helpers/amount";
import type { WalletAddress } from "../helpers/walletAddress";
import { Card } from "../ui/Card";
import { PrimaryButton } from "../ui/PrimaryButton";
import { ShieldIcon } from "../ui/ShieldIcon";

type ConfidentialAssetsProps = { walletAddress: WalletAddress };

/**
 * Allows the user to decrypt the confidential asset balance. Displays a placeholder
 * by default.
 */
export function ConfidentialAssets({ walletAddress }: ConfidentialAssetsProps) {
  const cusdcAddress = useCusdcAddress();
  const contractAddresses = useMemo(() => [cusdcAddress], [cusdcAddress]);

  // Zama: check if the user is allowed to call the contract
  const {
    data: hasPermit,
    isLoading: isPermitLoading,
    error: permitError,
  } = useHasPermit({ contractAddresses });
  // Zama: prepare permission grant request
  const { mutateAsync: grantPermit, isPending: isGranting, error: grantError } = useGrantPermit();

  const [revealed, setRevealed] = useState(false);
  const canDecrypt = revealed && hasPermit === true;
  const gateError = permitError ?? grantError;

  async function seeBalance() {
    if (permitError !== null) {
      return;
    }

    // Zama: ask for permission if the user hasn't granted it yet
    if (hasPermit !== true) {
      await grantPermit(contractAddresses);
    }

    setRevealed(true);
  }

  return (
    <Card className="mt-4 px-4 py-4">
      <h2 className="text-[17px] text-white">Confidential Assets</h2>
      {canDecrypt ? (
        <ConfidentialBalance tokenAddress={cusdcAddress} account={walletAddress} />
      ) : (
        <HiddenBalance
          disabled={isPermitLoading || isGranting || permitError !== null || revealed}
          label={isGranting ? "Signing" : isPermitLoading || revealed ? "Loading" : "See Balance"}
          onSeeBalance={() => {
            void seeBalance().catch(() => undefined);
          }}
        />
      )}
      {gateError !== null ? (
        <p className="mt-3 text-[14px] text-white">{gateError.message}</p>
      ) : null}
    </Card>
  );
}

function HiddenBalance({
  disabled,
  label,
  onSeeBalance,
}: {
  disabled: boolean;
  label: string;
  onSeeBalance: () => void;
}) {
  return (
    <div className="mt-4 flex items-center justify-between gap-3">
      <div className="flex min-w-0 items-center gap-3">
        <ShieldIcon />
        <p className="truncate text-[17px] text-white">{hiddenBalance} cUSDC</p>
      </div>
      <PrimaryButton size="sm" disabled={disabled} onClick={onSeeBalance}>
        {label}
      </PrimaryButton>
    </div>
  );
}

function ConfidentialBalance({
  tokenAddress,
  account,
}: {
  tokenAddress: `0x${string}`;
  account: WalletAddress;
}) {
  // Zama: read confidential balance
  const {
    data: balance,
    isLoading,
    error,
  } = useConfidentialBalance({ address: tokenAddress, account });

  return (
    <>
      <div className="mt-4 flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <ShieldIcon />
          <p className="truncate text-[17px] text-white">
            {balance === undefined ? hiddenBalance : formatTokenAmount(balance, usdcDecimals)} cUSDC
          </p>
        </div>
        {balance === undefined ? (
          <PrimaryButton size="sm" disabled>
            {isLoading ? "Loading" : "See Balance"}
          </PrimaryButton>
        ) : null}
      </div>
      {error !== null ? <p className="mt-3 text-[14px] text-white">{error.message}</p> : null}
    </>
  );
}

import { useConfidentialBalance, useGrantPermit, useHasPermit } from "@zama-fhe/react-sdk";
import { useMemo, useState } from "react";
import { useCShareAddress } from "../app/cshare";
import { hiddenBalance, usdcDecimals } from "../app/usdc";
import { formatTokenAmount } from "../helpers/amount";
import type { WalletAddress } from "../helpers/walletAddress";
import { PrimaryButton } from "../ui/PrimaryButton";
import { ShareIcon } from "../ui/ShareIcon";
import { ClaimShares } from "./ClaimShares";
import { StoredBatches } from "./StoredBatches";

type VaultSharesProps = { walletAddress: WalletAddress };

/**
 * UI showing share balance (confidential) and a list of deposit batches
 */
export function VaultShares({ walletAddress }: VaultSharesProps) {
  const shareAddress = useCShareAddress();
  const [revealed, setRevealed] = useState(false);
  const contractAddresses = useMemo(() => [shareAddress], [shareAddress]);

  // Zama: check if the user is allowed to call the contract
  const {
    data: hasPermit,
    isLoading: isPermitLoading,
    error: permitError,
  } = useHasPermit({ contractAddresses });
  // Zama: prepare permission grant request
  const { mutateAsync: grantPermit, isPending: isGranting, error: grantError } = useGrantPermit();

  const canDecrypt = revealed && hasPermit === true;
  const gateError = permitError ?? grantError;

  async function seeShares() {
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
    <section className="mt-4 rounded-[22px] bg-[#2a241c] px-5 py-5">
      {canDecrypt ? (
        <ConfidentialShares tokenAddress={shareAddress} account={walletAddress} />
      ) : (
        <HiddenShares
          disabled={isPermitLoading || isGranting || permitError !== null || revealed}
          label={isGranting ? "Signing" : isPermitLoading || revealed ? "Loading" : "See Shares"}
          onSeeShares={() => {
            void seeShares().catch(() => undefined);
          }}
        />
      )}
      {gateError !== null ? (
        <p className="mt-3 text-[14px] text-white">{gateError.message}</p>
      ) : null}
      <StoredBatches walletAddress={walletAddress} direction="deposit" />
      <ClaimShares walletAddress={walletAddress} />
    </section>
  );
}

function HiddenShares({
  disabled,
  label,
  onSeeShares,
}: {
  disabled: boolean;
  label: string;
  onSeeShares: () => void;
}) {
  return (
    <div className="flex items-center justify-between gap-3">
      <div className="flex min-w-0 items-center gap-3">
        <ShareIcon />
        <p className="truncate text-[17px] text-white">Shares: {hiddenBalance}</p>
      </div>
      <PrimaryButton size="sm" disabled={disabled} onClick={onSeeShares}>
        {label}
      </PrimaryButton>
    </div>
  );
}

function ConfidentialShares({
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
      <div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <ShareIcon />
          <p className="truncate text-[17px] text-white">
            Shares:{" "}
            {balance === undefined ? hiddenBalance : formatTokenAmount(balance, usdcDecimals)}
          </p>
        </div>
        {balance === undefined ? (
          <PrimaryButton size="sm" disabled>
            {isLoading ? "Loading" : "See Shares"}
          </PrimaryButton>
        ) : null}
      </div>
      {error !== null ? <p className="mt-3 text-[14px] text-white">{error.message}</p> : null}
    </>
  );
}

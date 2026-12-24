import {
  useConfidentialBalance,
  useGrantPermit,
  useHasPermit,
  useUnshieldAll,
} from "@zama-fhe/react-sdk";
import { useMemo, useState } from "react";
import { formatTokenAmount } from "../helpers/amount";
import type { WalletAddress } from "../helpers/walletAddress";
import { useCusdcAddress } from "../tokens/cusdc";
import { hiddenBalance, usdcDecimals } from "../tokens/usdc";
import { Card } from "../ui/Card";
import { PrimaryButton } from "../ui/PrimaryButton";
import { ShieldIcon } from "../ui/ShieldIcon";

type ConfidentialAssetsProps = {
  walletAddress: WalletAddress;
  onUnshield: (txHash: string) => void;
};

/**
 * Allows the user to decrypt the confidential asset balance. Displays a placeholder
 * by default.
 */
export function ConfidentialAssets({ walletAddress, onUnshield }: ConfidentialAssetsProps) {
  const cusdcAddress = useCusdcAddress();
  const contractAddresses = useMemo(() => [cusdcAddress], [cusdcAddress]);
  const [error, setError] = useState<string | null>(null);

  // Zama: check if the user is allowed to call the contract
  const {
    data: hasPermit,
    isLoading: isPermitLoading,
    error: permitError,
  } = useHasPermit({ contractAddresses });
  // Zama: prepare permission grant request
  const { mutateAsync: grantPermit, isPending: isGranting, error: grantError } = useGrantPermit();
  // Zama: prepare unshield of the full cUSDC balance
  const { mutateAsync: unshieldAll, isPending: isUnshielding } = useUnshieldAll(cusdcAddress);

  const [revealed, setRevealed] = useState(false);
  const [permitAction, setPermitAction] = useState<"seeBalance" | "unshield" | null>(null);
  const canDecrypt = revealed && hasPermit === true;
  const gateError = permitError ?? grantError;
  const unshieldDisabled = isPermitLoading || isGranting || isUnshielding || permitError !== null;

  async function seeBalance() {
    if (permitError !== null) {
      return;
    }

    // Zama: ask for permission if the user hasn't granted it yet
    if (hasPermit !== true) {
      setPermitAction("seeBalance");
      try {
        await grantPermit(contractAddresses);
      } finally {
        setPermitAction(null);
      }
    }

    setRevealed(true);
  }

  async function unshield() {
    setError(null);

    try {
      if (permitError !== null) {
        return;
      }

      // Zama: ask for permission if the user hasn't granted it yet
      if (hasPermit !== true) {
        setPermitAction("unshield");
        try {
          await grantPermit(contractAddresses);
        } finally {
          setPermitAction(null);
        }
      }

      // Zama: unshield cUSDC back to USDC
      const { txHash, receipt } = await unshieldAll();
      if (receipt.status === "reverted") {
        throw new Error("Unshield transaction reverted.");
      }

      onUnshield(txHash);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unshield failed.");
    }
  }

  return (
    <Card className="mt-4 px-4 py-4">
      <h2 className="text-[17px] text-white">Confidential Assets</h2>
      {canDecrypt ? (
        <ConfidentialBalance
          tokenAddress={cusdcAddress}
          account={walletAddress}
          unshieldLabel={
            isUnshielding ? "Unshielding" : permitAction === "unshield" ? "Signing" : "Unshield"
          }
          unshieldDisabled={unshieldDisabled}
          onUnshield={() => {
            void unshield();
          }}
        />
      ) : (
        <HiddenBalance
          seeBalanceDisabled={isPermitLoading || isGranting || permitError !== null || revealed}
          seeBalanceLabel={
            permitAction === "seeBalance"
              ? "Signing"
              : isPermitLoading || revealed
                ? "Loading"
                : "See Balance"
          }
          unshieldLabel={
            isUnshielding ? "Unshielding" : permitAction === "unshield" ? "Signing" : "Unshield"
          }
          unshieldDisabled={unshieldDisabled || revealed}
          onSeeBalance={() => {
            void seeBalance().catch(() => undefined);
          }}
          onUnshield={() => {
            void unshield();
          }}
        />
      )}
      {gateError !== null ? (
        <p className="mt-3 text-[14px] text-white">{gateError.message}</p>
      ) : null}
      {error !== null ? <p className="mt-3 text-[14px] text-white">{error}</p> : null}
    </Card>
  );
}

function HiddenBalance({
  seeBalanceDisabled,
  seeBalanceLabel,
  unshieldDisabled,
  unshieldLabel,
  onSeeBalance,
  onUnshield,
}: {
  seeBalanceDisabled: boolean;
  seeBalanceLabel: string;
  unshieldDisabled: boolean;
  unshieldLabel: string;
  onSeeBalance: () => void;
  onUnshield: () => void;
}) {
  return (
    <div className="mt-4 flex items-center justify-between gap-3">
      <div className="flex min-w-0 items-center gap-3">
        <ShieldIcon />
        <p className="truncate text-[17px] text-white">{hiddenBalance} cUSDC</p>
      </div>
      <div className="flex shrink-0 flex-col items-end gap-2">
        <PrimaryButton size="sm" disabled={seeBalanceDisabled} onClick={onSeeBalance}>
          {seeBalanceLabel}
        </PrimaryButton>
        <UnshieldButton disabled={unshieldDisabled} label={unshieldLabel} onClick={onUnshield} />
      </div>
    </div>
  );
}

function ConfidentialBalance({
  tokenAddress,
  account,
  unshieldDisabled,
  unshieldLabel,
  onUnshield,
}: {
  tokenAddress: `0x${string}`;
  account: WalletAddress;
  unshieldDisabled: boolean;
  unshieldLabel: string;
  onUnshield: () => void;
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
        <div className="flex shrink-0 flex-col items-end gap-2">
          {balance === undefined ? (
            <PrimaryButton size="sm" disabled>
              {isLoading ? "Loading" : "See Balance"}
            </PrimaryButton>
          ) : null}
          <UnshieldButton
            disabled={unshieldDisabled || balance === 0n}
            label={unshieldLabel}
            onClick={onUnshield}
          />
        </div>
      </div>
      {error !== null ? <p className="mt-3 text-[14px] text-white">{error.message}</p> : null}
    </>
  );
}

function UnshieldButton({
  disabled,
  label,
  onClick,
}: {
  disabled: boolean;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      className="rounded-full bg-pill-active px-3.5 py-2 text-[14px] text-white disabled:opacity-40"
      onClick={onClick}
    >
      {label}
    </button>
  );
}

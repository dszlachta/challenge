import { matchZamaError } from "@zama-fhe/sdk";
import type { Batch } from "@zama-fhe/sdk/vaults";
import { useBatch, useClaim } from "@zama-fhe/react-sdk/vaults";
import { useCallback, useEffect, useState } from "react";
import { useSupportedChainId } from "../chain/chain";
import type { WalletAddress } from "../helpers/walletAddress";
import { PrimaryButton } from "../ui/PrimaryButton";
import { Spinner } from "../ui/Spinner";
import { isVaultBatcher, loadBatches, type BatchDirection, type StoredBatch } from "./batches";

type ClaimProps = { walletAddress: WalletAddress };

export function ClaimShares({ walletAddress }: ClaimProps) {
  return (
    <ClaimBatches walletAddress={walletAddress} direction="deposit" label="Claim your cShares" />
  );
}

export function ClaimCusdc({ walletAddress }: ClaimProps) {
  return <ClaimBatches walletAddress={walletAddress} direction="redeem" label="Claim your cUSDC" />;
}

/**
 * Unified UI to claim finalized batches, both deposit and redeem.
 */
function ClaimBatches({
  walletAddress,
  direction,
  label,
}: ClaimProps & { direction: BatchDirection; label: string }) {
  const chainId = useSupportedChainId();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [reads, setReads] = useState<Record<string, Batch | undefined>>({});
  const batches = loadBatches(walletAddress).filter(
    (batch) => batch.chainId === chainId && isVaultBatcher(chainId, batch.batcher, direction),
  );
  const claimable = batches.filter(
    (batch) => reads[batchKey(batch)]?.actions.includes("claim") === true,
  );
  const hasFinalized = batches.some((batch) => reads[batchKey(batch)]?.state === "finalized");
  // Zama: prepare claim
  const claim = useClaim();

  const onRead = useCallback((key: string, data: Batch | undefined) => {
    setReads((current) => (current[key] === data ? current : { ...current, [key]: data }));
  }, []);

  async function claimBatches() {
    setError(null);
    setBusy(true);

    try {
      for (const batch of claimable) {
        // Zama: claim the batch. Deposit claims pay cShares; redeem claims pay cUSDC
        await claim.mutateAsync({
          chainId: batch.chainId,
          batcher: batch.batcher,
          batchId: batch.batchId,
          account: walletAddress,
        });
      }
    } catch (caught) {
      // Zama: map the SDK error to a message
      const message = matchZamaError(caught, {
        _: (unknownError) =>
          unknownError instanceof Error ? unknownError.message : "Claim failed.",
      });
      setError(message ?? "Claim failed.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      {batches.map((batch) => (
        <BatchClaimRead
          key={batchKey(batch)}
          batch={batch}
          account={walletAddress}
          onRead={onRead}
        />
      ))}
      {!hasFinalized || claimable.length === 0 ? null : (
        <>
          <PrimaryButton
            className="mt-4 w-full"
            disabled={busy}
            onClick={() => {
              void claimBatches();
            }}
          >
            {busy ? <Spinner /> : null}
            {busy ? "Claiming" : label}
          </PrimaryButton>
          {error !== null ? <p className="mt-3 text-[14px] text-white">{error}</p> : null}
        </>
      )}
    </>
  );
}

function BatchClaimRead({
  batch,
  account,
  onRead,
}: {
  batch: StoredBatch;
  account: WalletAddress;
  onRead: (key: string, data: Batch | undefined) => void;
}) {
  // Zama: fetch batch data
  const { data } = useBatch(batch, { account });
  const key = batchKey(batch);

  useEffect(() => {
    onRead(key, data);
  }, [data, key, onRead]);

  return null;
}

function batchKey(batch: StoredBatch): string {
  return `${batch.chainId}:${batch.batcher}:${batch.batchId.toString()}`;
}

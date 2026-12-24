import { useBatch } from "@zama-fhe/react-sdk/vaults";
import type { Batch } from "@zama-fhe/sdk/vaults";
import { useCallback, useEffect, useState } from "react";
import { useSupportedChainId } from "../chain/chain";
import type { WalletAddress } from "../helpers/walletAddress";
import { isVaultBatcher, loadBatches, type StoredBatch } from "./batches";
import { ClaimCusdc } from "./ClaimShares";
import { batchKey, StoredBatches } from "./StoredBatches";

/**
 * A list of redeem batches
 */
export function VaultRedeems({ walletAddress }: { walletAddress: WalletAddress }) {
  const chainId = useSupportedChainId();
  const [reads, setReads] = useState<Record<string, Batch | undefined>>({});
  const batches = loadBatches(walletAddress).filter(
    (batch) => batch.chainId === chainId && isVaultBatcher(chainId, batch.batcher, "redeem"),
  );
  const visible = batches.filter((batch) => reads[batchKey(batch)]?.state !== "canceled");

  const onRead = useCallback((key: string, data: Batch | undefined) => {
    setReads((current) => (current[key] === data ? current : { ...current, [key]: data }));
  }, []);

  if (batches.length === 0) {
    return null;
  }

  return (
    <>
      {batches.map((batch) => (
        <RedeemBatchRead key={batchKey(batch)} batch={batch} onRead={onRead} />
      ))}
      {visible.length === 0 ? null : (
        <section className="mt-4 rounded-[22px] bg-[#2a241c] px-5 py-5">
          <p className="text-[17px] text-white">Redeem tokens</p>
          <StoredBatches walletAddress={walletAddress} direction="redeem" />
          <ClaimCusdc walletAddress={walletAddress} />
        </section>
      )}
    </>
  );
}

function RedeemBatchRead({
  batch,
  onRead,
}: {
  batch: StoredBatch;
  onRead: (key: string, data: Batch | undefined) => void;
}) {
  // Zama: fetch batch data
  const { data } = useBatch(batch);
  const key = batchKey(batch);

  useEffect(() => {
    onRead(key, data);
  }, [data, key, onRead]);

  return null;
}

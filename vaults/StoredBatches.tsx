import { useBatch } from "@zama-fhe/react-sdk/vaults";
import { useSupportedChainId } from "../chain/chain";
import type { WalletAddress } from "../helpers/walletAddress";
import { isVaultBatcher, loadBatches, type BatchDirection, type StoredBatch } from "./batches";

/**
 * List of stored batches
 */
export function StoredBatches({
  walletAddress,
  direction,
}: {
  walletAddress: WalletAddress;
  direction: BatchDirection;
}) {
  const chainId = useSupportedChainId();
  const batches = loadBatches(walletAddress).filter(
    (batch) => batch.chainId === chainId && isVaultBatcher(chainId, batch.batcher, direction),
  );

  if (batches.length === 0) {
    return null;
  }

  return (
    <ul className="mt-4 space-y-2">
      {batches.map((batch) => (
        <StoredBatchRow
          key={`${batch.chainId}:${batch.batcher}:${batch.batchId.toString()}`}
          batch={batch}
        />
      ))}
    </ul>
  );
}

function StoredBatchRow({ batch }: { batch: StoredBatch }) {
  // Zama: fetch batch data
  const { data, isLoading, error } = useBatch(batch);
  const status =
    error !== null ? error.message : isLoading || data === undefined ? "Loading" : data.state;

  return (
    <li className="flex items-center justify-between gap-3 text-[14px]">
      <span className="truncate text-white">
        {batch.vaultId} #{batch.batchId.toString()}
      </span>
      <span className="shrink-0 text-muted">{status}</span>
    </li>
  );
}

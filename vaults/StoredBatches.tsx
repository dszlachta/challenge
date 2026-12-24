import { useBatch } from "@zama-fhe/react-sdk/vaults";
import type { Batch } from "@zama-fhe/sdk/vaults";
import { useCallback, useEffect, useState } from "react";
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
  const [reads, setReads] = useState<Record<string, BatchRead>>({});
  const batches = loadBatches(walletAddress).filter(
    (batch) => batch.chainId === chainId && isVaultBatcher(chainId, batch.batcher, direction),
  );
  const visible = batches.filter((batch) => reads[batchKey(batch)]?.data?.state !== "canceled");

  const onRead = useCallback((key: string, read: BatchRead) => {
    setReads((current) => (sameRead(current[key], read) ? current : { ...current, [key]: read }));
  }, []);

  if (batches.length === 0) {
    return null;
  }

  return (
    <>
      {batches.map((batch) => (
        <StoredBatchRead key={batchKey(batch)} batch={batch} onRead={onRead} />
      ))}
      {visible.length === 0 ? null : (
        <ul className="mt-4 space-y-2">
          {visible.map((batch) => (
            <StoredBatchRow key={batchKey(batch)} batch={batch} read={reads[batchKey(batch)]} />
          ))}
        </ul>
      )}
    </>
  );
}

type BatchRead = { data: Batch | undefined; isLoading: boolean; error: Error | null };

function StoredBatchRead({
  batch,
  onRead,
}: {
  batch: StoredBatch;
  onRead: (key: string, read: BatchRead) => void;
}) {
  // Zama: fetch batch data
  const { data, isLoading, error } = useBatch(batch);
  const key = batchKey(batch);

  useEffect(() => {
    onRead(key, { data, isLoading, error });
  }, [data, error, isLoading, key, onRead]);

  return null;
}

function StoredBatchRow({ batch, read }: { batch: StoredBatch; read: BatchRead | undefined }) {
  const status =
    read !== undefined && read.error !== null
      ? read.error.message
      : read === undefined || read.isLoading || read.data === undefined
        ? "Loading"
        : read.data.state;

  return (
    <li className="flex items-center justify-between gap-3 text-[14px]">
      <span className="truncate text-white">
        {batch.vaultId} #{batch.batchId.toString()}
      </span>
      <span className="shrink-0 text-muted">{status}</span>
    </li>
  );
}

function sameRead(left: BatchRead | undefined, right: BatchRead): boolean {
  return (
    left !== undefined &&
    left.data === right.data &&
    left.isLoading === right.isLoading &&
    left.error === right.error
  );
}

export function batchKey(batch: StoredBatch): string {
  return `${batch.chainId}:${batch.batcher}:${batch.batchId.toString()}`;
}

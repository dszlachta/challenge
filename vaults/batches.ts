import type { BatchRef } from "@zama-fhe/sdk/vaults";
import { chainAddresses, type SupportedChainId } from "../chain/addresses";
import type { WalletAddress } from "../helpers/walletAddress";

export type StoredBatch = BatchRef & { vaultId: string };
export type BatchDirection = "deposit" | "redeem";

const storagePrefix = "zama.vault.batches.";

/**
 * Save batches to localStorage. We need to store them to keep track of their status and
 * perform operations like `claim`.
 */
export function saveBatches(account: WalletAddress, batches: readonly StoredBatch[]): void {
  window.localStorage.setItem(
    storageKey(account),
    toJson(mergeBatches(loadBatches(account), batches)),
  );
}

export function loadBatches(account: WalletAddress): StoredBatch[] {
  const json = window.localStorage.getItem(storageKey(account));
  if (json === null) {
    return [];
  }

  return fromJson(json);
}

function mergeBatches(
  existing: readonly StoredBatch[],
  incoming: readonly StoredBatch[],
): StoredBatch[] {
  const merged = [...existing];

  for (const batch of incoming) {
    const index = merged.findIndex((item) => sameBatch(item, batch));
    if (index === -1) {
      merged.push(batch);
    } else {
      merged[index] = batch;
    }
  }

  return merged;
}

function sameBatch(left: StoredBatch, right: StoredBatch): boolean {
  return (
    left.chainId === right.chainId &&
    left.batcher.toLowerCase() === right.batcher.toLowerCase() &&
    left.batchId === right.batchId
  );
}

export function isVaultBatcher(
  chainId: SupportedChainId,
  batcher: StoredBatch["batcher"],
  direction: BatchDirection,
): boolean {
  const vaults = chainAddresses[chainId].vaults;
  const normalized = batcher.toLowerCase();
  return (
    vaults.alpha[direction].toLowerCase() === normalized ||
    vaults.beta[direction].toLowerCase() === normalized
  );
}

function storageKey(account: WalletAddress): string {
  return `${storagePrefix}${account.toLowerCase()}`;
}

function toJson(batches: readonly StoredBatch[]): string {
  return JSON.stringify(batches, (_key, value: unknown) =>
    typeof value === "bigint" ? value.toString() : value,
  );
}

function fromJson(json: string): StoredBatch[] {
  return JSON.parse(json, (key, value: unknown) =>
    key === "batchId" && typeof value === "string" ? BigInt(value) : value,
  ) as StoredBatch[];
}

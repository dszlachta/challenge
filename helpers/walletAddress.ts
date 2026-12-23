import { isAddress } from "viem";

export type WalletAddress = `0x${string}`;

export function parseWalletAddress(value: string | undefined): WalletAddress | undefined {
  if (value === undefined || !isAddress(value)) {
    return undefined;
  }

  return value;
}

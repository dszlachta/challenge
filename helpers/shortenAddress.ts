import type { WalletAddress } from "./walletAddress";

export function shortenAddress(address: WalletAddress): string {
  if (address.length <= 13) {
    return address;
  }

  return `${address.slice(0, 8)}...${address.slice(-6)}`;
}

import { foundry, sepolia } from "@reown/appkit/networks";
import { useChainId, useConnection } from "wagmi";
import { isSupportedChainId, type SupportedChainId } from "./addresses";

const anvilId = foundry.id;

export const chainDisplay = {
  [sepolia.id]: {
    value: "sepolia",
    label: "Sepolia",
    explorerTxUrl: (txId: string) => `https://sepolia.etherscan.io/tx/${txId}`,
    explorerLabel: "View on Sepolia explorer",
  },
  [anvilId]: { value: "anvil", label: "Anvil", explorerTxUrl: undefined, explorerLabel: undefined },
} as const;

export function useSupportedChainId(): SupportedChainId {
  const { chainId: walletChainId } = useConnection();
  const selectedChainId = useChainId();
  const chainId = walletChainId ?? selectedChainId;

  if (!isSupportedChainId(chainId)) {
    throw new Error(`Unsupported chain: ${chainId}`);
  }

  return chainId;
}

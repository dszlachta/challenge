import { useMemo } from "react";
import { useSupportedChainId } from "../chain/chain";
import { stableVaultGroup } from "./vaults";

/**
 * Hook that returns the hardcoded vault configuration
 */
export function useStableVaultGroup() {
  const chainId = useSupportedChainId();
  return useMemo(() => stableVaultGroup(chainId), [chainId]);
}

import { chainAddresses } from "./addresses";
import { useSupportedChainId } from "./chain";

export function useCShareAddress(): `0x${string}` {
  return chainAddresses[useSupportedChainId()].vaults.alpha.cShare;
}

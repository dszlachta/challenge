import { chainAddresses } from "../chain/addresses";
import { useSupportedChainId } from "../chain/chain";

export function useCShareAddress(): `0x${string}` {
  return chainAddresses[useSupportedChainId()].vaults.alpha.cShare;
}

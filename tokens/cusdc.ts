import { chainAddresses } from "../chain/addresses";
import { useSupportedChainId } from "../chain/chain";

export function useCusdcAddress(): `0x${string}` {
  return chainAddresses[useSupportedChainId()].cUsdc;
}

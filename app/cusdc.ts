import { chainAddresses } from "./addresses";
import { useSupportedChainId } from "./chain";

export function useCusdcAddress(): `0x${string}` {
  return chainAddresses[useSupportedChainId()].cUsdc;
}

import { erc20Abi } from "viem";
import { useReadContract } from "wagmi";
import { chainAddresses } from "../chain/addresses";
import { useSupportedChainId } from "../chain/chain";
import { demoUsdcBalance } from "../demo-data";
import { formatTokenAmount } from "../helpers/amount";
import type { WalletAddress } from "../helpers/walletAddress";

export const usdcDecimals = 6;
export const hiddenBalance = "*".repeat(usdcDecimals);

export type UsdcBalance = { amount: string; isZero: boolean };

export function useUsdcBalance(
  demoMode: boolean,
  walletAddress: WalletAddress | undefined,
): UsdcBalance {
  const chainId = useSupportedChainId();
  const tokenAddress = chainAddresses[chainId].usdc;

  const { data } = useReadContract({
    address: tokenAddress,
    abi: erc20Abi,
    functionName: "balanceOf",
    args: walletAddress === undefined ? undefined : [walletAddress],
    chainId,
    query: { enabled: !demoMode && walletAddress !== undefined },
  });

  if (demoMode) {
    return toBalance(demoUsdcBalance);
  }

  if (data === undefined) {
    return { amount: "0", isZero: true };
  }

  return toBalance(formatTokenAmount(data, usdcDecimals));
}

function toBalance(amount: string): UsdcBalance {
  const value = Number(amount);
  return { amount: amount === "" ? "0" : amount, isZero: !Number.isFinite(value) || value <= 0 };
}

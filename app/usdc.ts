import { sepolia } from "@reown/appkit/networks";
import { erc20Abi, formatUnits } from "viem";
import { useChainId, useReadContract } from "wagmi";
import { demoUsdcBalance } from "../demo-data";

const sepoliaUsdcAddress = "0x1c7D4B196Cb0C7B01d743Fbc6116a902379C7238";
const usdcDecimals = 6;
const localChainId = 31337;

const localDeployments = import.meta.glob<{ usdc: string }>(
  "../tools/local-chain/deployments/local.json",
  { eager: true, import: "default" },
);

export type UsdcBalance = { amount: string; isZero: boolean };

export function useUsdcBalance(demoMode: boolean, walletAddress: string | undefined): UsdcBalance {
  const chainId = useChainId();
  const tokenAddress = usdcAddressForChain(chainId);
  const account =
    walletAddress !== undefined && walletAddress.startsWith("0x")
      ? (walletAddress as `0x${string}`)
      : undefined;

  const { data } = useReadContract({
    address: tokenAddress,
    abi: erc20Abi,
    functionName: "balanceOf",
    args: account === undefined ? undefined : [account],
    query: { enabled: !demoMode && account !== undefined && tokenAddress !== undefined },
  });

  if (demoMode) {
    return toBalance(demoUsdcBalance);
  }

  if (data === undefined) {
    return { amount: "0", isZero: true };
  }

  return toBalance(formatUsdcAmount(data));
}

function usdcAddressForChain(chainId: number): `0x${string}` | undefined {
  if (chainId === localChainId) {
    const deployment = Object.values(localDeployments)[0];
    const address = deployment?.usdc;
    if (address !== undefined && address.startsWith("0x")) {
      return address as `0x${string}`;
    }
    return undefined;
  }

  if (chainId === sepolia.id) {
    return sepoliaUsdcAddress;
  }

  return sepoliaUsdcAddress;
}

function formatUsdcAmount(value: bigint): string {
  if (value === 0n) {
    return "0";
  }

  const formatted = formatUnits(value, usdcDecimals);
  if (!formatted.includes(".")) {
    return formatted;
  }

  return formatted.replace(/\.?0+$/, "");
}

function toBalance(amount: string): UsdcBalance {
  const value = Number(amount);
  return { amount: amount === "" ? "0" : amount, isZero: !Number.isFinite(value) || value <= 0 };
}

import { useShield } from "@zama-fhe/react-sdk";
import { parseUnits } from "viem";
import { chainDisplay, useSupportedChainId } from "../chain/chain";
import { useCusdcAddress } from "../tokens/cusdc";
import { usdcDecimals, useUsdcBalance } from "../tokens/usdc";
import { isPositiveAmount } from "../helpers/amount";
import { shortenAddress } from "../helpers/shortenAddress";
import type { WalletAddress } from "../helpers/walletAddress";
import { ShieldForm } from "./ShieldForm";

type ShieldViewProps = {
  walletAddress: WalletAddress;
  onCancel: () => void;
  onSuccess: (txHash: string) => void;
};

export function ShieldView({ walletAddress, onCancel, onSuccess }: ShieldViewProps) {
  const chainId = useSupportedChainId();
  const network = chainDisplay[chainId];
  const cusdcAddress = useCusdcAddress();
  const usdcBalance = useUsdcBalance(false, walletAddress);

  // Zama: prepare shield operation
  const { mutateAsync: shield } = useShield({ address: cusdcAddress });

  async function onSubmit(amount: string) {
    if (!isPositiveAmount(amount)) {
      throw new Error("Enter an amount to shield.");
    }

    // Zama: shield the token. The user receives a confidential one as a result, e.g. USDC -> shield -> cUSDC
    const { txHash, receipt } = await shield({ amount: parseUnits(amount, usdcDecimals) });
    if (receipt.status === "reverted") {
      throw new Error("Shield transaction reverted.");
    }

    onSuccess(txHash);
  }

  return (
    <ShieldForm
      shieldFrom={shortenAddress(walletAddress)}
      networkValue={network.value}
      networkLabel={network.label}
      balance={usdcBalance.amount}
      onCancel={onCancel}
      onSubmit={onSubmit}
    />
  );
}

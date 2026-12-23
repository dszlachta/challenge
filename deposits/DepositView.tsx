import { matchZamaError } from "@zama-fhe/sdk";
import { useDeposit } from "@zama-fhe/react-sdk/vaults";
import { useState } from "react";
import { parseUnits } from "viem";
import { isPositiveAmount } from "../helpers/amount";
import { shortenAddress } from "../helpers/shortenAddress";
import type { WalletAddress } from "../helpers/walletAddress";
import { chainDisplay, useSupportedChainId } from "../chain/chain";
import { usdcDecimals } from "../tokens/usdc";
import { PrimaryButton } from "../ui/PrimaryButton";
import { Spinner } from "../ui/Spinner";
import { saveBatches } from "../vaults/batches";
import { useStableVaultGroup } from "../vaults/useStableVaultGroup";
import { DepositForm } from "./DepositForm";

type DepositViewProps = {
  walletAddress: WalletAddress;
  onCancel: () => void;
  onSuccess: (txHash: string) => void;
};

export function DepositView({ walletAddress, onCancel, onSuccess }: DepositViewProps) {
  const [amount, setAmount] = useState("");
  const [agreed, setAgreed] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const chainId = useSupportedChainId();
  const group = useStableVaultGroup();
  const network = chainDisplay[chainId];

  // Zama: prepare deposit
  const deposit = useDeposit({
    onSuccess: ({ batches, txHashes }) => {
      saveBatches(walletAddress, batches);
      const txHash = txHashes.at(-1);
      if (txHash === undefined) {
        setError("Deposit succeeded but no transaction hash was returned.");
        return;
      }
      onSuccess(txHash);
    },
    onError: (caught) => {
      // Zama: map the SDK error to a message
      const message = matchZamaError(caught, {
        VAULT_JOIN_UNCONFIRMED: (unconfirmed) =>
          `Deposit was mined (${unconfirmed.txHash}) but could not be confirmed. Do not retry.`,
        _: (unknownError) =>
          unknownError instanceof Error ? unknownError.message : "Deposit failed.",
      });
      setError(message ?? "Deposit failed.");
    },
  });

  function submit() {
    setError(null);

    if (!agreed) {
      setError("Accept the Terms of Use to continue.");
      return;
    }

    if (!isPositiveAmount(amount)) {
      setError("Enter an amount to deposit.");
      return;
    }

    try {
      // Zama: make the deposit
      deposit.mutate({ group, vaultId: "alpha", amount: parseUnits(amount, usdcDecimals) });
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Enter an amount to deposit.");
    }
  }

  return (
    <DepositForm
      depositFrom={shortenAddress(walletAddress)}
      networkValue={network.value}
      networkLabel={network.label}
      amount={amount}
      agreed={agreed}
      busy={deposit.isPending}
      error={error}
      submitButton={
        <PrimaryButton className="mt-6" disabled={deposit.isPending} onClick={submit}>
          {deposit.isPending ? <Spinner /> : null}
          {deposit.isPending ? "Depositing" : "Accept Terms"}
        </PrimaryButton>
      }
      onAmountChange={setAmount}
      onAgreedChange={setAgreed}
      onDismissError={() => {
        setError(null);
        deposit.reset();
      }}
      onCancel={onCancel}
    />
  );
}

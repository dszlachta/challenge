import { sepolia } from "@reown/appkit/networks";
import { useState } from "react";
import { chainDisplay } from "../chain/chain";
import { demoDepositAmount } from "../demo-data";
import { isPositiveAmount } from "../helpers/amount";
import { wait } from "../helpers/wait";
import { PrimaryButton } from "../ui/PrimaryButton";
import { Spinner } from "../ui/Spinner";
import { DepositForm } from "./DepositForm";

const mockDepositFrom = "0x60a304...92d075";

type DemoDepositViewProps = { onCancel: () => void; onSuccess: () => void };

export function DemoDepositView({ onCancel, onSuccess }: DemoDepositViewProps) {
  const [agreed, setAgreed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit() {
    setError(null);
    setBusy(true);

    try {
      await submitDemoDeposit({ amount: demoDepositAmount, agreed });
      onSuccess();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Deposit failed.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <DepositForm
      depositFrom={mockDepositFrom}
      networkValue={chainDisplay[sepolia.id].value}
      networkLabel={chainDisplay[sepolia.id].label}
      amount={demoDepositAmount}
      amountDisabled
      agreed={agreed}
      busy={busy}
      error={error}
      submitButton={
        <PrimaryButton
          className="mt-6"
          disabled={busy}
          onClick={() => {
            void submit();
          }}
        >
          {busy ? <Spinner /> : null}
          {busy ? "Depositing" : "Accept Terms"}
        </PrimaryButton>
      }
      onAmountChange={() => undefined}
      onAgreedChange={setAgreed}
      onDismissError={() => {
        setError(null);
      }}
      onCancel={onCancel}
    />
  );
}

async function submitDemoDeposit({
  amount,
  agreed,
}: {
  amount: string;
  agreed: boolean;
}): Promise<void> {
  await wait(900);

  if (!agreed) {
    throw new Error("Accept the Terms of Use to continue.");
  }

  if (!isPositiveAmount(amount)) {
    throw new Error("Enter an amount to deposit.");
  }
}

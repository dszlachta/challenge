import { useState } from "react";
import { demoWithdrawAmount } from "../demo-data";
import { isPositiveAmount } from "../helpers/amount";
import { wait } from "../helpers/wait";
import { PrimaryButton } from "../ui/PrimaryButton";
import { Spinner } from "../ui/Spinner";
import { WithdrawalForm } from "./WithdrawalForm";

const mockWithdrawFrom = "0x60a304...92d075";

type DemoWithdrawalViewProps = { onCancel: () => void; onSuccess: () => void };

export function DemoWithdrawalView({ onCancel, onSuccess }: DemoWithdrawalViewProps) {
  const [agreed, setAgreed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit() {
    setError(null);
    setBusy(true);

    try {
      await submitDemoWithdraw({ amount: demoWithdrawAmount, agreed });
      onSuccess();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Withdraw failed.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <WithdrawalForm
      withdrawFrom={mockWithdrawFrom}
      networkValue="ethereum"
      networkLabel="Ethereum"
      amount={demoWithdrawAmount}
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
          {busy ? "Withdrawing" : "Accept Terms"}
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

async function submitDemoWithdraw({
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
    throw new Error("Enter an amount to withdraw.");
  }
}

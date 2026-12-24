import { useState } from "react";
import { formatUsd } from "../helpers/amount";
import { AmountPanel } from "../ui/AmountPanel";
import { ErrorBanner } from "../ui/ErrorBanner";
import { FieldLabel } from "../ui/FieldLabel";
import { FormScreen } from "../ui/FormScreen";
import { FormTitle } from "../ui/FormTitle";
import { NetworkSelect } from "../ui/NetworkSelect";
import { PrimaryButton } from "../ui/PrimaryButton";
import { ReadOnlyField } from "../ui/ReadOnlyField";
import { ReceivePanel } from "../ui/ReceivePanel";
import { SecondaryButton } from "../ui/SecondaryButton";
import { Spinner } from "../ui/Spinner";
import { TokenPill } from "../ui/TokenPill";
import { UsdcIcon } from "../ui/UsdcIcon";

type ShieldStatus = "idle" | "loading" | "error";

type ShieldFormProps = {
  shieldFrom: string;
  networkValue: string;
  networkLabel: string;
  balance: string;
  initialAmount?: string;
  amountDisabled?: boolean;
  onCancel: () => void;
  onSubmit: (amount: string) => Promise<void>;
};

export function ShieldForm({
  shieldFrom,
  networkValue,
  networkLabel,
  balance,
  initialAmount = "",
  amountDisabled = false,
  onCancel,
  onSubmit,
}: ShieldFormProps) {
  const [amount, setAmount] = useState(initialAmount);
  const [status, setStatus] = useState<ShieldStatus>("idle");
  const [error, setError] = useState<string | null>(null);

  const receiveAmount = amount === "" ? "0" : amount;
  const receiveUsd = formatUsd(amount);
  const busy = status === "loading";
  const amountLocked = busy || amountDisabled;

  async function submit() {
    setError(null);
    setStatus("loading");

    try {
      await onSubmit(amount);
    } catch (caught) {
      setStatus("error");
      setError(caught instanceof Error ? caught.message : "Shield failed.");
    }
  }

  return (
    <FormScreen>
      <FormTitle>Shield USDC</FormTitle>

      <ReadOnlyField label="Shield from" value={shieldFrom} />
      <NetworkSelect value={networkValue} label={networkLabel} asLabel />

      <FieldLabel>Enter amount</FieldLabel>
      <AmountPanel
        amount={amount}
        disabled={amountLocked}
        balance={balance}
        token={<TokenPill filled icon={<UsdcIcon />} label="USDC" />}
        onAmountChange={setAmount}
        onMax={() => {
          setAmount(balance);
        }}
      />

      <FieldLabel>Receive</FieldLabel>
      <ReceivePanel
        amount={receiveAmount}
        usd={receiveUsd}
        token={<TokenPill filled icon={<UsdcIcon />} label="cUSDC" />}
      />

      <PrimaryButton
        className="mt-6"
        disabled={busy}
        onClick={() => {
          void submit();
        }}
      >
        {busy ? <Spinner /> : null}
        {busy ? "Shielding" : "Shield"}
      </PrimaryButton>

      <SecondaryButton disabled={busy} onClick={onCancel}>
        Cancel
      </SecondaryButton>

      {status === "error" && error !== null ? (
        <ErrorBanner
          message={error}
          onDismiss={() => {
            setStatus("idle");
            setError(null);
          }}
        />
      ) : null}
    </FormScreen>
  );
}

import type { ReactNode } from "react";
import { useState } from "react";
import { formatUsd } from "../helpers/amount";
import { formatProcessingTime } from "../helpers/processingTime";
import { AmountPanel } from "../ui/AmountPanel";
import { DetailRow } from "../ui/DetailRow";
import { ErrorBanner } from "../ui/ErrorBanner";
import { FieldLabel } from "../ui/FieldLabel";
import { FormScreen } from "../ui/FormScreen";
import { FormTitle } from "../ui/FormTitle";
import { NetworkSelect } from "../ui/NetworkSelect";
import { ReadOnlyField } from "../ui/ReadOnlyField";
import { ReceivePanel } from "../ui/ReceivePanel";
import { SecondaryButton } from "../ui/SecondaryButton";
import { ShareIcon } from "../ui/ShareIcon";
import { TermsAgreement } from "../ui/TermsAgreement";
import { TokenPill } from "../ui/TokenPill";
import { UsdcIcon } from "../ui/UsdcIcon";

const mockBalance = "0.00";

type WithdrawalFormProps = {
  withdrawFrom: string;
  networkValue: string;
  networkLabel: string;
  amount: string;
  amountDisabled?: boolean;
  agreed: boolean;
  busy: boolean;
  error: string | null;
  submitButton: ReactNode;
  onAmountChange: (amount: string) => void;
  onAgreedChange: (agreed: boolean) => void;
  onDismissError: () => void;
  onCancel: () => void;
};

export function WithdrawalForm({
  withdrawFrom,
  networkValue,
  networkLabel,
  amount,
  amountDisabled = false,
  agreed,
  busy,
  error,
  submitButton,
  onAmountChange,
  onAgreedChange,
  onDismissError,
  onCancel,
}: WithdrawalFormProps) {
  const [processingTime] = useState(() => formatProcessingTime(new Date()));
  const receiveAmount = amount === "" ? "0" : amount;
  const receiveUsd = formatUsd(amount);
  const amountLocked = busy || amountDisabled;

  return (
    <FormScreen>
      <FormTitle>Withdraw from cUSDC Yield</FormTitle>

      <ReadOnlyField label="Withdraw from" value={withdrawFrom} spaced />
      <NetworkSelect value={networkValue} label={networkLabel} />

      <FieldLabel>Enter amount</FieldLabel>
      <AmountPanel
        amount={amount}
        disabled={amountLocked}
        balance={mockBalance}
        token={<TokenPill icon={<ShareIcon />} label="cShare" />}
        onAmountChange={onAmountChange}
      />

      <FieldLabel>Receive</FieldLabel>
      <ReceivePanel
        amount={receiveAmount}
        usd={receiveUsd}
        token={<TokenPill filled icon={<UsdcIcon />} label="cUSDC" />}
      />

      <DetailRow label="Exchange rate" value="1 cShare = 1 cUSDC" />
      <DetailRow label="Redemption Fee" value="0%" spaced />
      <DetailRow label="Processing Time" value={processingTime} spaced />

      <TermsAgreement checked={agreed} disabled={busy} onChange={onAgreedChange} />

      {submitButton}

      <SecondaryButton disabled={busy} onClick={onCancel}>
        Cancel
      </SecondaryButton>

      {error !== null ? <ErrorBanner message={error} onDismiss={onDismissError} /> : null}
    </FormScreen>
  );
}

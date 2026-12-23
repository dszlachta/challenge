import type { ReactNode } from "react";
import { formatUsd } from "../helpers/amount";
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

type DepositFormProps = {
  depositFrom: string;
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

export function DepositForm({
  depositFrom,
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
}: DepositFormProps) {
  const receiveAmount = amount === "" ? "0" : amount;
  const receiveUsd = formatUsd(amount);
  const amountLocked = busy || amountDisabled;

  return (
    <FormScreen>
      <FormTitle>Deposit into cUSDC Yield</FormTitle>

      <ReadOnlyField label="Deposit from" value={depositFrom} />
      <NetworkSelect value={networkValue} label={networkLabel} asLabel />

      <FieldLabel>Enter amount</FieldLabel>
      <AmountPanel
        amount={amount}
        disabled={amountLocked}
        balance={mockBalance}
        token={<TokenPill filled icon={<UsdcIcon />} label="cUSDC" />}
        onAmountChange={onAmountChange}
        onMax={() => {
          onAmountChange(mockBalance);
        }}
      />

      <FieldLabel>Receive</FieldLabel>
      <ReceivePanel
        amount={receiveAmount}
        usd={receiveUsd}
        token={<TokenPill icon={<ShareIcon />} label="cShare" />}
      />

      <DetailRow label="Exchange rate" value="1 cUSDC = 1 cShare" />

      <TermsAgreement checked={agreed} disabled={busy} onChange={onAgreedChange} />

      {submitButton}

      <SecondaryButton disabled={busy} onClick={onCancel}>
        Cancel
      </SecondaryButton>

      <p className="mt-6 text-[12px] leading-5 text-muted">
        All vaults contain smart contract risk and various degrees of economic risk. This includes,
        but is not limited to, liquidity provisioning which can result in impermanent loss and use
        of leverage, meaning there is liquidation risk
      </p>

      {error !== null ? <ErrorBanner message={error} onDismiss={onDismissError} /> : null}
    </FormScreen>
  );
}

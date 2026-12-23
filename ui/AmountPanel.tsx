import type { ReactNode } from "react";
import { AmountInput } from "./AmountInput";
import { Card } from "./Card";
import { MaxButton } from "./MaxButton";

type AmountPanelProps = {
  amount: string;
  disabled?: boolean;
  token: ReactNode;
  balance: string;
  onAmountChange: (value: string) => void;
  onMax?: () => void;
};

export function AmountPanel({
  amount,
  disabled = false,
  token,
  balance,
  onAmountChange,
  onMax,
}: AmountPanelProps) {
  return (
    <Card className="mt-2 px-4 py-3">
      <div className="flex items-center justify-between gap-3">
        <AmountInput value={amount} disabled={disabled} onChange={onAmountChange} />
        {token}
      </div>
      <div className="mt-4 flex items-center justify-end gap-2 text-[14px] text-muted">
        <span>Balance: {balance}</span>
        <MaxButton disabled={disabled} onClick={onMax} />
      </div>
    </Card>
  );
}

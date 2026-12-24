import { sepolia } from "@reown/appkit/networks";
import { chainDisplay } from "../chain/chain";
import { demoShieldAmount } from "../demo-data";
import { isPositiveAmount } from "../helpers/amount";
import { wait } from "../helpers/wait";
import { useUsdcBalance } from "../tokens/usdc";
import { ShieldForm } from "./ShieldForm";

const mockShieldFrom = "0x60a304...92d075";

type DemoShieldViewProps = { onCancel: () => void; onSuccess: () => void };

export function DemoShieldView({ onCancel, onSuccess }: DemoShieldViewProps) {
  const usdcBalance = useUsdcBalance(true, undefined);

  async function onSubmit(amount: string) {
    const result = await runShield({ amount });
    if (!result.ok) {
      throw new Error(result.message);
    }
    onSuccess();
  }

  return (
    <ShieldForm
      shieldFrom={mockShieldFrom}
      networkValue={chainDisplay[sepolia.id].value}
      networkLabel={chainDisplay[sepolia.id].label}
      balance={usdcBalance.amount}
      initialAmount={demoShieldAmount}
      amountDisabled
      onCancel={onCancel}
      onSubmit={onSubmit}
    />
  );
}

async function runShield({
  amount,
}: {
  amount: string;
}): Promise<{ ok: true } | { ok: false; message: string }> {
  await wait(900);

  if (!isPositiveAmount(amount)) {
    return { ok: false, message: "Enter an amount to shield." };
  }

  return { ok: true };
}

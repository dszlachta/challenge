import type { ReactNode } from "react";
import { Card } from "./Card";

type ReceivePanelProps = { amount: string; token: ReactNode; usd: string };

export function ReceivePanel({ amount, token, usd }: ReceivePanelProps) {
  return (
    <Card className="mt-2 px-4 py-3">
      <div className="flex items-center justify-between gap-3">
        <p className="text-[40px] leading-none">{amount}</p>
        {token}
      </div>
      <p className="mt-2 text-[15px] text-muted">${usd}</p>
    </Card>
  );
}

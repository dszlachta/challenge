import { BottomNav } from "../app/BottomNav";
import { demoUnshieldTxId } from "../demo-data";
import { ConfidentialAssets } from "../confidential-assets/ConfidentialAssets";
import { DemoConfidentialAssets } from "../confidential-assets/DemoConfidentialAssets";
import type { WalletAddress } from "../helpers/walletAddress";
import { useUsdcBalance } from "../tokens/usdc";
import { Card } from "../ui/Card";
import { PrimaryButton } from "../ui/PrimaryButton";
import { ScreenHeader } from "../ui/ScreenHeader";
import { ShieldIcon } from "../ui/ShieldIcon";
import { UsdcIcon } from "../ui/UsdcIcon";

const actions = [
  { id: "deposit", label: "Deposit", tone: "gold" },
  { id: "send", label: "Send", tone: "muted" },
  { id: "buy", label: "Buy", tone: "muted" },
  { id: "more", label: "More", tone: "muted" },
] as const;

type HomeViewProps = {
  demoMode: boolean;
  walletAddress: WalletAddress | undefined;
  onShield: () => void;
  onUnshield: (txHash: string) => void;
  onHome: () => void;
  onEarn: () => void;
};

export function HomeView({
  demoMode,
  walletAddress,
  onShield,
  onUnshield,
  onHome,
  onEarn,
}: HomeViewProps) {
  const usdcBalance = useUsdcBalance(demoMode, walletAddress);

  return (
    <>
      <ScreenHeader title="Home" />

      <div className="flex-1 overflow-y-auto px-4 pb-4">
        <div className="mt-6 grid grid-cols-4 gap-2">
          {actions.map((action) => (
            <div key={action.id} className="flex flex-col items-center gap-2">
              <div className="flex h-14 w-14 items-center justify-center rounded-full border border-card-border text-white">
                <ActionIcon id={action.id} />
              </div>
              <span className="text-[13px] text-white">{action.label}</span>
            </div>
          ))}
        </div>

        <Card className="mt-8 px-4 py-4">
          <h2 className="text-[17px] text-white">Assets</h2>
          <div className="mt-4 flex items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-3">
              <UsdcIcon size="md" />
              <p className="truncate text-[17px] text-white">{usdcBalance.amount} USDC</p>
            </div>
            <PrimaryButton size="sm" disabled={usdcBalance.isZero} onClick={onShield}>
              <ShieldIcon size="sm" />
              Shield
            </PrimaryButton>
          </div>
        </Card>

        {demoMode ? (
          <DemoConfidentialAssets onUnshield={() => onUnshield(demoUnshieldTxId)} />
        ) : walletAddress === undefined ? null : (
          <ConfidentialAssets walletAddress={walletAddress} onUnshield={onUnshield} />
        )}
      </div>

      <BottomNav active="home" onHome={onHome} onEarn={onEarn} />
    </>
  );
}

function ActionIcon({ id }: { id: (typeof actions)[number]["id"] }) {
  if (id === "deposit") {
    return (
      <svg
        viewBox="0 0 24 24"
        className="h-6 w-6"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
      >
        <path d="M12 5v14" />
        <path d="m6.5 13.5 5.5 5.5 5.5-5.5" />
      </svg>
    );
  }

  if (id === "send") {
    return (
      <svg
        viewBox="0 0 24 24"
        className="h-6 w-6"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
      >
        <path d="M7 17 17 7" />
        <path d="M9 7h8v8" />
      </svg>
    );
  }

  if (id === "buy") {
    return (
      <svg
        viewBox="0 0 24 24"
        className="h-6 w-6"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
      >
        <path d="M10 8.5a3.5 3.5 0 1 1 0 7 3.5 3.5 0 0 1 0-7z" />
        <path d="M14 8.5a3.5 3.5 0 1 1 0 7 3.5 3.5 0 0 1 0-7z" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 24 24" className="h-6 w-6" fill="currentColor">
      <circle cx="6.5" cy="12" r="1.4" />
      <circle cx="12" cy="12" r="1.4" />
      <circle cx="17.5" cy="12" r="1.4" />
    </svg>
  );
}

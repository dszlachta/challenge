import type { ReactNode } from "react";
import { BottomNav } from "./BottomNav";
import { useUsdcBalance } from "./usdc";

const actions = [
  { id: "deposit", label: "Deposit", tone: "gold" },
  { id: "send", label: "Send", tone: "muted" },
  { id: "buy", label: "Buy", tone: "muted" },
  { id: "more", label: "More", tone: "muted" },
] as const;

type HomeViewProps = {
  demoMode: boolean;
  walletAddress: string | undefined;
  onShield: () => void;
  onHome: () => void;
  onEarn: () => void;
};

export function HomeView({ demoMode, walletAddress, onShield, onHome, onEarn }: HomeViewProps) {
  const usdcBalance = useUsdcBalance(demoMode, walletAddress);

  return (
    <>
      <header className="flex items-center justify-between px-5 pt-4 pb-3">
        <HeaderIcon label="Profile">
          <PersonIcon />
        </HeaderIcon>
        <h1 className="font-display text-[28px] leading-none text-gold">Home</h1>
        <HeaderIcon label="Help">
          <HelpIcon />
        </HeaderIcon>
      </header>

      <div className="flex-1 overflow-y-auto px-4 pb-4">
        <div className="mt-6 grid grid-cols-4 gap-2">
          {actions.map((action) => (
            <div key={action.id} className="flex flex-col items-center gap-2">
              <div
                className="flex h-14 w-14 items-center justify-center rounded-full border border-card-border text-white"
              >
                <ActionIcon id={action.id} />
              </div>
              <span className="text-[13px] text-white">{action.label}</span>
            </div>
          ))}
        </div>

        <section className="mt-8 rounded-[22px] bg-card px-4 py-4">
          <h2 className="text-[17px] text-white">Assets</h2>
          <div className="mt-4 flex items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-3">
              <UsdcIcon />
              <p className="truncate text-[17px] text-white">{usdcBalance.amount} USDC</p>
            </div>
            <button
              type="button"
              disabled={usdcBalance.isZero}
              className="flex shrink-0 items-center gap-1.5 rounded-full bg-gold px-3.5 py-2 text-[14px] text-black disabled:opacity-40"
              onClick={onShield}
            >
              <ShieldIcon />
              Shield
            </button>
          </div>
        </section>
      </div>

      <BottomNav active="home" onHome={onHome} onEarn={onEarn} />
    </>
  );
}

function HeaderIcon({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div
      aria-label={label}
      className="flex h-10 w-10 items-center justify-center rounded-full border border-card-border text-white"
    >
      {children}
    </div>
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

function UsdcIcon() {
  return (
    <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#2775ca] text-[16px] text-white">
      $
    </span>
  );
}

function ShieldIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-4 w-4"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
    >
      <path d="M12 3.5 5.5 6v5.2c0 4.1 2.7 7.2 6.5 8.3 3.8-1.1 6.5-4.2 6.5-8.3V6L12 3.5z" />
    </svg>
  );
}

function PersonIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-5 w-5"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
    >
      <circle cx="12" cy="8" r="3.2" />
      <path d="M5.5 19c1.4-3.2 3.6-4.8 6.5-4.8S17.1 15.8 18.5 19" />
    </svg>
  );
}

function HelpIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-5 w-5"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
    >
      <path d="M9.2 9.2a2.8 2.8 0 1 1 3.7 2.6c-.8.4-1.4 1-1.4 1.9" />
      <circle cx="12" cy="17.2" r="0.8" fill="currentColor" stroke="none" />
    </svg>
  );
}

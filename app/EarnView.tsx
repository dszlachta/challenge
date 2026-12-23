import type { ReactNode } from "react";
import { BottomNav } from "./BottomNav";

type AssetCard = {
  id: string;
  name: string;
  subtitle?: string;
  apy?: string;
  soon?: boolean;
  icon: "eur" | "bolt" | "bank" | "eth" | "btc" | "usd" | "gold";
  clickable?: boolean;
};

const filters = ["All", "EUR", "USD", "ETH"] as const;

const assets: AssetCard[] = [
  { id: "cusd", name: "cUSD", subtitle: "Zama", apy: "5.07% APY", icon: "usd", clickable: true },
  { id: "eur", name: "EUR", apy: "5.14% APY", icon: "eur" },
  { id: "usd-bold", name: "USD", subtitle: "Bold", apy: "9.27% APY", icon: "bolt" },
  { id: "usd-rwas", name: "USD", subtitle: "RWAs", apy: "6.93% APY", icon: "bank" },
  { id: "eth", name: "ETH", apy: "3.73% APY", icon: "eth" },
  { id: "btc", name: "BTC", apy: "1.21% APY", icon: "btc" },
  { id: "gold", name: "Gold", soon: true, icon: "gold" },
];

export function EarnView({
  onOpenToken,
  onHome,
  onEarn,
}: {
  onOpenToken: () => void;
  onHome: () => void;
  onEarn: () => void;
}) {
  return (
    <>
      <header className="flex items-center justify-between px-5 pt-4 pb-3">
        <HeaderIcon label="Profile">
          <PersonIcon />
        </HeaderIcon>
        <h1 className="font-display text-[28px] leading-none text-gold">Earn</h1>
        <HeaderIcon label="Help">
          <HelpIcon />
        </HeaderIcon>
      </header>

      <div className="flex-1 overflow-y-auto px-4 pb-4">
        <div className="mb-6 flex gap-2">
          {filters.map((filter) => (
            <div
              key={filter}
              className={
                filter === "All"
                  ? "rounded-full bg-pill-active px-5 py-2 text-sm text-white"
                  : "rounded-full bg-pill px-5 py-2 text-sm text-muted"
              }
            >
              {filter}
            </div>
          ))}
        </div>

        <h2 className="text-[28px] leading-tight font-medium">Earn on your assets</h2>
        <p className="mt-1 mb-4 text-[15px] text-muted">Automated rewards. No lockups.</p>

        <div className="grid grid-cols-2 gap-2.5">
          {assets.map((asset) =>
            asset.clickable === true ? (
              <button
                key={asset.id}
                type="button"
                className="rounded-[22px] border border-card-border bg-card p-4 text-left"
                onClick={onOpenToken}
              >
                <AssetCardBody asset={asset} />
              </button>
            ) : (
              <div
                key={asset.id}
                className="rounded-[22px] border border-card-border bg-card p-4 opacity-60"
              >
                <AssetCardBody asset={asset} />
              </div>
            ),
          )}
        </div>
      </div>

      <BottomNav active="earn" onHome={onHome} onEarn={onEarn} />
    </>
  );
}

function AssetCardBody({ asset }: { asset: AssetCard }) {
  return (
    <>
      <div className="mb-6 flex items-center gap-2.5">
        <AssetIcon icon={asset.icon} />
        <div>
          <p className="text-[17px] leading-none">{asset.name}</p>
          {asset.subtitle === undefined ? null : (
            <p className="mt-1 text-[13px] leading-none text-muted">{asset.subtitle}</p>
          )}
        </div>
      </div>
      <p className="text-[13px] text-muted">Earn</p>
      {asset.soon === true ? (
        <p className="text-[17px] text-gold">Soon</p>
      ) : (
        <p className="text-[17px] text-apy">{asset.apy}</p>
      )}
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

function AssetIcon({ icon }: { icon: AssetCard["icon"] }) {
  if (icon === "gold") {
    return (
      <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#f5c518] text-white">
        <span className="block h-4 w-4 rounded-full border-2 border-white" />
      </div>
    );
  }

  return (
    <div className="flex h-9 w-9 items-center justify-center rounded-full bg-icon text-white">
      {icon === "eur" ? <span className="text-lg leading-none">€</span> : null}
      {icon === "bolt" ? <BoltIcon /> : null}
      {icon === "bank" ? <BankIcon /> : null}
      {icon === "eth" ? <EthIcon /> : null}
      {icon === "btc" ? <span className="text-base leading-none">₿</span> : null}
      {icon === "usd" ? <span className="text-lg leading-none">$</span> : null}
    </div>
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

function BoltIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor">
      <path d="M13 2 4 14h7l-1 8 10-14h-7l0-6z" />
    </svg>
  );
}

function BankIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor">
      <path d="M12 3 3 8h18L12 3zm-7 7h2v7H5v-7zm6 0h2v7h-2v-7zm6 0h2v7h-2v-7zM3 19h18v2H3v-2z" />
    </svg>
  );
}

function EthIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor">
      <path d="M12 2 5 12.2 12 16l7-3.8L12 2zm0 15.2L5 13.4 12 22l7-8.6-7 3.8z" />
    </svg>
  );
}

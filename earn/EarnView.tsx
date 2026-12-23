import { BottomNav } from "../app/BottomNav";
import { ScreenHeader } from "../ui/ScreenHeader";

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
  { id: "cusdc", name: "cUSDC", subtitle: "Zama", apy: "5.07% APY", icon: "usd", clickable: true },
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
      <ScreenHeader title="Earn" />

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
      {icon === "eth" ? <EthMark /> : null}
      {icon === "btc" ? <span className="text-base leading-none">₿</span> : null}
      {icon === "usd" ? <span className="text-lg leading-none">$</span> : null}
    </div>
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

function EthMark() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor">
      <path d="M12 2 5 12.2 12 16l7-3.8L12 2zm0 15.2L5 13.4 12 22l7-8.6-7 3.8z" />
    </svg>
  );
}

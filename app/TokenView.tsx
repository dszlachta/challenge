import { BottomNav } from "./BottomNav";
import tvlGraph from "./tvl-graph.png";

const tabs = ["Overview", "Your Balance", "Breakdown"] as const;

export function TokenView({
  onBack,
  onDeposit,
  onWithdraw,
  onHome,
  onEarn,
}: {
  onBack: () => void;
  onDeposit: () => void;
  onWithdraw: () => void;
  onHome: () => void;
  onEarn: () => void;
}) {
  return (
    <>
      <header className="relative flex items-center justify-center px-5 pt-4 pb-3">
        <button
          type="button"
          aria-label="Back"
          className="absolute left-5 flex h-10 w-10 items-center justify-center rounded-full border border-card-border"
          onClick={onBack}
        >
          <BackIcon />
        </button>
        <h1 className="font-display text-[28px] leading-none text-gold">Liquid</h1>
      </header>

      <div className="flex-1 overflow-y-auto px-4 pb-4">
        <div className="mt-4 flex items-center justify-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-icon text-lg">
            $
          </div>
          <p className="font-display text-[28px] leading-none text-gold">cUSD Yield</p>
        </div>

        <p className="mt-3 text-center text-[40px] leading-none">
          5.07% <span className="align-middle text-[15px] text-muted">APY</span> <InfoIcon />
        </p>

        <div className="mt-6 grid grid-cols-2 gap-3">
          <button
            type="button"
            className="rounded-full bg-gold py-3.5 text-[16px] text-black"
            onClick={onDeposit}
          >
            Deposit
          </button>
          <button
            type="button"
            className="rounded-full bg-pill-active py-3.5 text-[16px] text-white"
            onClick={onWithdraw}
          >
            Withdraw
          </button>
        </div>

        <div className="mt-10 grid grid-cols-3 text-center text-[15px]">
          {tabs.map((tab) => (
            <div
              key={tab}
              className={
                tab === "Overview"
                  ? "border-b border-white pb-3 text-white"
                  : "border-b border-transparent pb-3 text-muted"
              }
            >
              {tab}
            </div>
          ))}
        </div>

        <section className="mt-4 rounded-[22px] bg-[#2a241c] px-5 py-5">
          <p className="text-center text-[16px] text-gold">Deposit 1,000 cUSD and you could earn</p>
          <p className="mt-2 text-center text-[22px]">$50.71</p>
          <div className="relative mt-6 h-1.5 rounded-full bg-[#5a5348]">
            <div className="absolute inset-y-0 left-0 w-[22%] rounded-full bg-gold" />
            <div className="absolute top-1/2 left-[22%] h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full bg-gold" />
          </div>
        </section>

        <section className="mt-3 rounded-[22px] bg-card px-5 pt-5 pb-3">
          <p className="flex items-center gap-1 text-[14px] text-muted">
            TVL <InfoIcon />
          </p>
          <p className="mt-1 text-[28px] leading-none">$104M</p>
          {/* The TVL chart is a cropped screenshot, not a Next.js image. */}
          {/* oxlint-disable-next-line next/no-img-element */}
          <img src={tvlGraph} alt="TVL graph" className="mt-3 w-full" />
        </section>

        <section className="mt-3 flex items-end justify-between rounded-[22px] bg-card px-5 py-5">
          <div>
            <p className="flex items-center gap-1 text-[14px] text-muted">
              14 Day APY <InfoIcon />
            </p>
            <p className="mt-1 text-[28px] leading-none">5.07%</p>
          </div>
          <div className="flex items-center gap-1 rounded-full bg-pill-active px-3 py-1.5 text-sm">
            14D <span aria-hidden="true">⌄</span>
          </div>
        </section>
      </div>

      <BottomNav active="earn" onHome={onHome} onEarn={onEarn} />
    </>
  );
}

function BackIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-5 w-5"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
    >
      <path d="M15 5 8 12l7 7" />
    </svg>
  );
}

function InfoIcon() {
  return (
    <span className="inline-flex h-3.5 w-3.5 items-center justify-center rounded-full border border-muted text-[9px] leading-none text-muted">
      i
    </span>
  );
}

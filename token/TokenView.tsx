import { BottomNav } from "../app/BottomNav";
import type { WalletAddress } from "../helpers/walletAddress";
import { BackHeader } from "../ui/BackHeader";
import { Card } from "../ui/Card";
import { InfoIcon } from "../ui/InfoIcon";
import { PrimaryButton } from "../ui/PrimaryButton";
import { DemoVaultShares } from "../vaults/DemoVaultShares";
import { VaultRedeems } from "../vaults/VaultRedeems";
import { VaultShares } from "../vaults/VaultShares";
import tvlGraph from "./tvl-graph.png";

const tabs = ["Overview", "Your Balance", "Breakdown"] as const;

export function TokenView({
  demoMode,
  walletAddress,
  onBack,
  onDeposit,
  onWithdraw,
  onHome,
  onEarn,
}: {
  demoMode: boolean;
  walletAddress: WalletAddress | undefined;
  onBack: () => void;
  onDeposit: () => void;
  onWithdraw: () => void;
  onHome: () => void;
  onEarn: () => void;
}) {
  return (
    <>
      <BackHeader title="Liquid" onBack={onBack} />

      <div className="flex-1 overflow-y-auto px-4 pb-4">
        <div className="mt-4 flex items-center justify-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-icon text-lg">
            $
          </div>
          <p className="font-display text-[28px] leading-none text-gold">cUSDC Yield</p>
        </div>

        <p className="mt-3 text-center text-[40px] leading-none">
          5.07% <span className="align-middle text-[15px] text-muted">APY</span> <InfoIcon />
        </p>

        <div className="mt-6 grid grid-cols-2 gap-3">
          <PrimaryButton className="w-full" onClick={onDeposit}>
            Deposit
          </PrimaryButton>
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

        {demoMode ? (
          <DemoVaultShares />
        ) : walletAddress === undefined ? null : (
          <>
            <VaultShares walletAddress={walletAddress} />
            <VaultRedeems walletAddress={walletAddress} />
          </>
        )}

        <Card className="mt-3 px-5 pt-5 pb-3">
          <p className="flex items-center gap-1 text-[14px] text-muted">
            TVL <InfoIcon />
          </p>
          <p className="mt-1 text-[28px] leading-none">$104M</p>
          {/* The TVL chart is a cropped screenshot, not a Next.js image. */}
          {/* oxlint-disable-next-line next/no-img-element */}
          <img src={tvlGraph} alt="TVL graph" className="mt-3 w-full" />
        </Card>

        <Card className="mt-3 flex items-end justify-between px-5 py-5">
          <div>
            <p className="flex items-center gap-1 text-[14px] text-muted">
              14 Day APY <InfoIcon />
            </p>
            <p className="mt-1 text-[28px] leading-none">5.07%</p>
          </div>
          <div className="flex items-center gap-1 rounded-full bg-pill-active px-3 py-1.5 text-sm">
            14D <span aria-hidden="true">⌄</span>
          </div>
        </Card>
      </div>

      <BottomNav active="earn" onHome={onHome} onEarn={onEarn} />
    </>
  );
}

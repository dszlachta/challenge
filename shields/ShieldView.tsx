import { useState } from "react";
import { shortenAddress } from "../app/address";
import { useUsdcBalance } from "../app/usdc";

const mockShieldFrom = "0x60a304...92d075";

type ShieldStatus = "idle" | "loading" | "error";

type ShieldViewProps = {
  demoMode: boolean;
  walletAddress: string | undefined;
  onCancel: () => void;
  onSuccess: () => void;
};

export function ShieldView({ demoMode, walletAddress, onCancel, onSuccess }: ShieldViewProps) {
  const [amount, setAmount] = useState("");
  const [status, setStatus] = useState<ShieldStatus>("idle");
  const [error, setError] = useState<string | null>(null);
  const usdcBalance = useUsdcBalance(demoMode, walletAddress);

  const receiveAmount = amount === "" ? "0" : amount;
  const receiveUsd = formatUsd(amount);
  const busy = status === "loading";
  const shieldFrom = demoMode
    ? mockShieldFrom
    : walletAddress === undefined
      ? ""
      : shortenAddress(walletAddress);

  async function submit() {
    setError(null);
    setStatus("loading");

    const result = await runShield({ amount });
    if (!result.ok) {
      setStatus("error");
      setError(result.message);
      return;
    }

    onSuccess();
  }

  return (
    <div className="relative flex h-full flex-col overflow-y-auto px-5 pt-8 pb-6">
      <h1 className="text-center font-display text-[28px] leading-none text-white">Shield USDC</h1>

      <label className="mt-8 block text-[15px] text-muted">
        Shield from
        <div className="mt-2 rounded-[18px] bg-card px-4 py-2 text-[16px] text-white">
          {shieldFrom}
        </div>
      </label>

      <label className="mt-5 block text-[15px] text-muted">
        Network
        <div className="relative mt-2">
          <select
            disabled
            value="sepolia"
            className="w-full appearance-none rounded-[18px] bg-card py-2 pr-10 pl-12 text-[16px] text-white"
          >
            <option value="sepolia">Sepolia</option>
          </select>
          <span className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2">
            <EthIcon />
          </span>
          <span className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 text-muted">
            ⌄
          </span>
        </div>
      </label>

      <p className="mt-5 text-[15px] text-muted">Enter amount</p>
      <section className="mt-2 rounded-[22px] bg-card px-4 py-3">
        <div className="flex items-center justify-between gap-3">
          <input
            value={amount}
            inputMode="decimal"
            placeholder="0.00"
            disabled={busy}
            className="w-full bg-transparent text-[40px] leading-none text-white outline-none placeholder:text-[#5c5c5c]"
            onChange={(event) => {
              setAmount(event.target.value);
            }}
          />
          <div className="flex shrink-0 items-center gap-2 rounded-full bg-pill px-3 py-1.5">
            <UsdcIcon />
            <span>USDC</span>
          </div>
        </div>
        <div className="mt-4 flex items-center justify-end gap-2 text-[14px] text-muted">
          <span>Balance: {usdcBalance.amount}</span>
          <button
            type="button"
            disabled={busy}
            className="rounded-full border border-card-border px-2.5 py-0.5 text-white"
            onClick={() => {
              setAmount(usdcBalance.amount);
            }}
          >
            Max
          </button>
        </div>
      </section>

      <p className="mt-5 text-[15px] text-muted">Receive</p>
      <section className="mt-2 rounded-[22px] bg-card px-4 py-3">
        <div className="flex items-center justify-between gap-3">
          <p className="text-[40px] leading-none">{receiveAmount}</p>
          <div className="flex items-center gap-2 rounded-full bg-pill px-3 py-1.5">
            <UsdcIcon />
            <span>cUSDC</span>
          </div>
        </div>
        <p className="mt-2 text-[15px] text-muted">${receiveUsd}</p>
      </section>

      <button
        type="button"
        disabled={busy}
        className="mt-6 flex items-center justify-center gap-2 rounded-full bg-gold py-3.5 text-[16px] text-black disabled:opacity-80"
        onClick={() => {
          void submit();
        }}
      >
        {status === "loading" ? <Spinner /> : null}
        {status === "loading" ? "Shielding" : "Shield"}
      </button>

      <button
        type="button"
        disabled={busy}
        className="mt-3 rounded-full border border-white/70 py-3.5 text-[16px]"
        onClick={onCancel}
      >
        Cancel
      </button>

      {status === "error" && error !== null ? (
        <div className="absolute inset-x-5 bottom-8 rounded-[18px] border border-card-border bg-[#2a1c1c] px-4 py-3 text-[14px] text-white shadow-lg">
          <p>{error}</p>
          <button
            type="button"
            className="mt-2 text-gold"
            onClick={() => {
              setStatus("idle");
              setError(null);
            }}
          >
            Dismiss
          </button>
        </div>
      ) : null}
    </div>
  );
}

async function runShield({
  amount,
}: {
  amount: string;
}): Promise<{ ok: true } | { ok: false; message: string }> {
  // TODO: submit the shield transaction.
  await wait(900);

  if (!isPositiveAmount(amount)) {
    return { ok: false, message: "Enter an amount to shield." };
  }

  return { ok: true };
}

function isPositiveAmount(amount: string): boolean {
  const value = Number(amount);
  return Number.isFinite(value) && value > 0;
}

function formatUsd(amount: string): string {
  const value = Number(amount);
  if (!Number.isFinite(value) || amount === "") {
    return "0.00";
  }
  return value.toFixed(2);
}

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => {
    window.setTimeout(resolve, ms);
  });
}

function Spinner() {
  return (
    <span
      aria-label="Loading"
      className="h-4 w-4 animate-spin rounded-full border-2 border-black/20 border-t-black"
    />
  );
}

function UsdcIcon() {
  return (
    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#2775ca] text-[13px] text-white">
      $
    </span>
  );
}

function EthIcon() {
  return (
    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white text-black">
      <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="currentColor">
        <path d="M12 2 5 12.2 12 16l7-3.8L12 2zm0 15.2L5 13.4 12 22l7-8.6-7 3.8z" />
      </svg>
    </span>
  );
}

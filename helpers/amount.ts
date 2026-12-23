import { formatUnits } from "viem";

export function isPositiveAmount(amount: string): boolean {
  const value = Number(amount);
  return Number.isFinite(value) && value > 0;
}

export function formatUsd(amount: string): string {
  const value = Number(amount);
  if (!Number.isFinite(value) || amount === "") {
    return "0.00";
  }

  return value.toFixed(2);
}

export function formatTokenAmount(value: bigint, decimals: number): string {
  if (value === 0n) {
    return "0";
  }

  const formatted = formatUnits(value, decimals);
  if (!formatted.includes(".")) {
    return formatted;
  }

  return formatted.replace(/\.?0+$/, "");
}

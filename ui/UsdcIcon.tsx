export function UsdcIcon({ size = "sm" }: { size?: "sm" | "md" }) {
  const className =
    size === "md"
      ? "flex h-9 w-9 items-center justify-center rounded-full bg-[#2775ca] text-[16px] text-white"
      : "flex h-6 w-6 items-center justify-center rounded-full bg-[#2775ca] text-[13px] text-white";

  return <span className={className}>$</span>;
}

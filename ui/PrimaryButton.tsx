import type { ReactNode } from "react";

type PrimaryButtonProps = {
  children: ReactNode;
  disabled?: boolean;
  onClick?: () => void;
  size?: "sm" | "lg";
  className?: string;
};

export function PrimaryButton({
  children,
  disabled = false,
  onClick,
  size = "lg",
  className = "",
}: PrimaryButtonProps) {
  const baseClassName =
    size === "sm"
      ? "flex shrink-0 items-center gap-1.5 rounded-full bg-gold px-3.5 py-2 text-[14px] text-black disabled:opacity-40"
      : "flex items-center justify-center gap-2 rounded-full bg-gold py-3.5 text-[16px] text-black disabled:opacity-80";

  return (
    <button
      type="button"
      disabled={disabled}
      className={`${baseClassName} ${className}`.trim()}
      onClick={onClick}
    >
      {children}
    </button>
  );
}

import type { ReactNode } from "react";

type SecondaryButtonProps = { children: ReactNode; disabled?: boolean; onClick?: () => void };

export function SecondaryButton({ children, disabled = false, onClick }: SecondaryButtonProps) {
  return (
    <button
      type="button"
      disabled={disabled}
      className="mt-3 rounded-full border border-white/70 py-3.5 text-center text-[16px]"
      onClick={onClick}
    >
      {children}
    </button>
  );
}

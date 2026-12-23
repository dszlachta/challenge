import type { ReactNode } from "react";

type TokenPillProps = { icon: ReactNode; label: string; filled?: boolean };

export function TokenPill({ icon, label, filled = false }: TokenPillProps) {
  const className = filled
    ? "flex shrink-0 items-center gap-2 rounded-full bg-pill px-3 py-1.5"
    : "flex items-center gap-2";

  return (
    <div className={className}>
      {icon}
      <span>{label}</span>
    </div>
  );
}

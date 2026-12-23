import type { ReactNode } from "react";

export function HeaderIcon({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div
      aria-label={label}
      className="flex h-10 w-10 items-center justify-center rounded-full border border-card-border text-white"
    >
      {children}
    </div>
  );
}

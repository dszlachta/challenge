import type { ReactNode } from "react";

export function FormTitle({ children }: { children: ReactNode }) {
  return (
    <h1 className="text-center font-display text-[28px] leading-none text-white">{children}</h1>
  );
}

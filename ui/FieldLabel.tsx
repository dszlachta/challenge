import type { ReactNode } from "react";

export function FieldLabel({ children }: { children: ReactNode }) {
  return <p className="mt-5 text-[15px] text-muted">{children}</p>;
}

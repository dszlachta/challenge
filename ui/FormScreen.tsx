import type { ReactNode } from "react";

export function FormScreen({ children }: { children: ReactNode }) {
  return (
    <div className="relative flex h-full flex-col overflow-y-auto px-5 pt-8 pb-6">{children}</div>
  );
}

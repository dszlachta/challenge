import type { ReactNode } from "react";

type CardProps = { children: ReactNode; className?: string };

export function Card({ children, className = "" }: CardProps) {
  return <section className={`rounded-[22px] bg-card ${className}`.trim()}>{children}</section>;
}

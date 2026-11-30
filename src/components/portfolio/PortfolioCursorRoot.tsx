import type { ReactNode } from "react";

export function PortfolioCursorRoot({ children }: { children: ReactNode }) {
  return <div className="portfolio-cursor-root min-h-screen">{children}</div>;
}

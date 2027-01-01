import type { ReactNode } from "react";
import "@/features/productivity-layer/styles.css";

export default function ProductivityLayout({ children }: { children: ReactNode }) {
  return <div className="productivity-host">{children}</div>;
}

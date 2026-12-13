import type { ReactNode } from "react";
import "@/app/studashboard/productivity-layer/_components/styles.css";

export const metadata = { title: "Productivity Layer | AkadVerse" };
export default function ProductivityLayout({ children }: { children: ReactNode }) {
  return <div className="productivity-host">{children}</div>;
}

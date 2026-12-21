import type { Metadata } from "next";
import { Google_Sans_Code, Plus_Jakarta_Sans } from "next/font/google";
import type { ReactNode } from "react";
import "./globals.css";
// Wraps the app in NextAuth's <SessionProvider> so client components
// anywhere in the tree can call useSession()/signIn()/signOut().
import { Providers } from "@/app/providers";
import { PageTitle } from "@/components/page-title";

// The site's typeface, served from our own domain by next/font (no request to Google at runtime). globals.css turns these
// into --font-sans and --font-mono. The code font's fallbacks are named here because Next has no size data for it and
// otherwise warns on every compile.
const jakartaSans = Plus_Jakarta_Sans({ variable: "--font-jakarta-sans", subsets: ["latin"], weight: "variable", display: "swap", fallback: ["system-ui", "sans-serif"] });
const googleSansCode = Google_Sans_Code({ variable: "--font-google-sans-code", subsets: ["latin"], weight: "variable", display: "swap", fallback: ["ui-monospace", "monospace"], preload: false });

// The tab title comes from <PageTitle /> below, not from here.
export const metadata: Metadata = {
  description: "Akadverse, your academic workspace.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${jakartaSans.variable} ${googleSansCode.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">
        <PageTitle />
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}

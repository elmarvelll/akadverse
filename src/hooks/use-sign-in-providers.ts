"use client";
import { useEffect, useState } from "react";
import { getProviders } from "next-auth/react";

// Which optional sign-in providers this deployment has configured. Google and Microsoft only appear when their
// credentials are set (see src/lib/auth.ts), so the buttons never point at a provider that doesn't exist. Local
// development is the exception: showGoogle / showMicrosoft stay true there so the page can be seen and worked on without
// keys, and pressing an unconfigured one shows providerNotSetUp() instead of starting a sign-in.
export const MICROSOFT_PROVIDER_ID = "azure-ad";
const PREVIEW_UNCONFIGURED = process.env.NODE_ENV === "development";

export const providerNotSetUp = (which: "google" | "microsoft") =>
  `${which === "google" ? "Google" : "Microsoft"} sign-in isn't set up on this server yet. Add its keys to .env and restart.`;

export function useSignInProviders() {
  const [options, setOptions] = useState<{ loading: boolean; failed: boolean; google: boolean; microsoft: boolean; devStudent: boolean }>({ loading: true, failed: false, google: false, microsoft: false, devStudent: false });
  useEffect(() => {
    let active = true;
    void getProviders().then(providers => {
      if (active) setOptions({ loading: false, failed: !providers, google: !!providers?.google, microsoft: !!providers?.[MICROSOFT_PROVIDER_ID], devStudent: !!providers?.["dev-student"] });
    }).catch(() => { if (active) setOptions({ loading: false, failed: true, google: false, microsoft: false, devStudent: false }); });
    return () => { active = false; };
  }, []);
  const preview = PREVIEW_UNCONFIGURED && !options.failed;
  return { ...options, showGoogle: options.google || preview, showMicrosoft: options.microsoft || preview };
}

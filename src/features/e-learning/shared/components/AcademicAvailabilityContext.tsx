"use client";

import { createContext, useContext } from "react";

// Optional presentation-only restrictions supplied by a role's layout, not authorization rules.
const Context = createContext<readonly string[]>([]);
export function AcademicAvailabilityProvider({ lockedPaths, children }: { lockedPaths: readonly string[]; children: React.ReactNode }) {
  return <Context.Provider value={lockedPaths}>{children}</Context.Provider>;
}
export const useAcademicAvailability = () => useContext(Context);

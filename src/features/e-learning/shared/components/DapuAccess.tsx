"use client";
import { createContext, use, type ReactNode } from "react";
import { DAPU_CAPABILITIES, type DapuCapability } from "@/lib/academic/dapu-capabilities";
const Context = createContext<readonly DapuCapability[]>(DAPU_CAPABILITIES);
export function DapuAccessProvider({ capabilities = DAPU_CAPABILITIES, children }: { capabilities?: readonly DapuCapability[]; children: ReactNode }) { return <Context value={capabilities}>{children}</Context>; }
export function useDapuAccess() { const capabilities = use(Context); return (capability: DapuCapability) => capabilities.includes(capability); }

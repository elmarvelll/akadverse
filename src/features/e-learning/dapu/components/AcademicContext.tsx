"use client";

import { createContext, useContext, useEffect, useState, type Dispatch, type SetStateAction } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { CalendarDays, LockKeyhole } from "lucide-react";
import { DAPU_SETUP, DAPU_PREPARATION_PATHS, DAPU_OPERATION_PATHS, isDapuOperation, operationsReady, type DapuAcademicState } from "../academic-session";
import { AcademicAvailabilityProvider } from "@/features/e-learning/shared/components/AcademicAvailabilityContext";

const Context = createContext<DapuAcademicState>({ sessionId: null, sessionActive: false, semesterId: null, semesterName: null, semesterActive: false });
export const useDapuAcademicState = () => useContext(Context);
const StateUpdater = createContext<Dispatch<SetStateAction<DapuAcademicState>> | null>(null);
const pendingState: DapuAcademicState = { sessionId: null, sessionActive: false, semesterId: null, semesterName: null, semesterActive: false, readinessPending: true };

export function DapuAcademicProvider({ state: suppliedState, children }: { state?: DapuAcademicState; children: React.ReactNode }) {
  const [resolvedState, setResolvedState] = useState<DapuAcademicState>(pendingState);
  const state = suppliedState ?? resolvedState;
  return (
    <StateUpdater.Provider value={setResolvedState}>
      <Context.Provider value={state}>
        <AcademicAvailabilityProvider lockedPaths={operationsReady(state) ? [] : DAPU_OPERATION_PATHS.filter(path => !DAPU_PREPARATION_PATHS.includes(path))}>
          {children}
        </AcademicAvailabilityProvider>
      </Context.Provider>
    </StateUpdater.Provider>);
}

// The server streams this small result after the shell is already visible. A refresh supplies a new result.
export function DapuAcademicStateUpdate({ state }: { state: DapuAcademicState }) {
  const update = useContext(StateUpdater);
  useEffect(() => { update?.(state); }, [update, state]);
  return null;
}

export function DapuPageFrame({ children }: { children: React.ReactNode }) {
  const state = useDapuAcademicState();
  const pathname = usePathname();
  const locked = isDapuOperation(pathname) && !DAPU_PREPARATION_PATHS.includes(pathname) && !operationsReady(state);
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm">
        <span className="flex items-center gap-2 font-semibold text-gray-900">
          <CalendarDays size={17} aria-hidden />Academic session
          <span>
            {state.readinessPending ? "Checking academic status…" : state.sessionName ?? "Not active"}
          </span>
        </span>
        <Link href={DAPU_SETUP} className="text-blue-700 hover:underline">
          {state.readinessPending ? "Checking setup…" : state.semesterName ?? "Configure semesters"} · {operationsReady(state) ? "Active" : state.readinessPending ? "Loading" : "Setup required"}
        </Link>
      </div>
      {locked &&
        <div role="status" className="flex flex-wrap items-start justify-between gap-4 rounded-xl border border-amber-200 bg-amber-50 p-5 text-amber-950">
          <div className="flex gap-3">
            <LockKeyhole size={20} className="mt-0.5 shrink-0" aria-hidden />
            <div>
              <p className="font-semibold">
                {state.readinessPending ? "Checking academic setup" : "Academic setup required"}
              </p>
              <p className="mt-1 text-sm">
                {state.missingRequirements?.slice(0, 4).join(" ") || "Configure academic setup, curriculum assignments and an active session and semester."}
              </p>
            </div>
          </div>
          <Link href={DAPU_SETUP} className="rounded-lg bg-amber-950 px-4 py-2 text-sm font-semibold text-white">
            Sessions &amp; Semesters
          </Link>
        </div>}
      {!locked && children}
    </div>);
}

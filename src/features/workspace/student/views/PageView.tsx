// src/features/workspace/student/views/PageView.tsx
//
// The student portal's landing page — where src/proxy.ts sends anyone whose
// session role is "student" (the default role for every new account).
//
// Adapted from the design you provided, with two changes to fit this
// project's actual auth setup:
//   1. Import paths fixed to match this project's tsconfig alias
//      ("@/*" -> "./src/*"): useAuth comes from "@/context/AuthContext",
//      not "@/src/context/AuthContext".
//   2. The user's first name now comes from useAuth() (backed by NextAuth's
//      session, itself populated from Prisma — see src/auth.ts's `jwt`
//      callback) instead of a separate fetch("/api/marketplace/user") call.
//      That route doesn't exist in this project, and — since the session
//      already carries firstName — adding it back would just be a second
//      network request for data we already have.

"use client";

import React, { useEffect, useState, useTransition, useRef } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { Zap, BookOpen, ShoppingBag, Loader2 } from "lucide-react";
import DashboardNavbar from "@/features/workspace/shared/components/student/DashboardNavbar";
import api from "@/lib/http/axios";
import type { ModuleState, WorkspaceModules } from "@/services/institutions/modules";

const workspaces = [
  {
    id: 1,
    module: "productivity" as const,
    title: "Productivity Layer",
    description: "Plan your day, allocate time to tasks, manage your schedule, and build habits.",
    icon: Zap,
    color: "text-blue-500",
    bgColor: "bg-blue-50",
    path: "/student/productivity-layer",
  },
  {
    id: 3,
    module: "marketplace" as const,
    title: "Marketplace",
    description: "Buy, sell, and hire within your campus community — browse products, list your own, and manage orders.",
    icon: ShoppingBag,
    color: "text-orange-500",
    bgColor: "bg-orange-50",
    path: "/student/marketplace",
  },
  {
    id: 4,
    module: "elearning" as const,
    title: "E-Learning",
    description: "Access courses, learning materials, and track academic progress. Includes learning dashboard, my courses, and learning resources.",
    icon: BookOpen,
    color: "text-green-500",
    bgColor: "bg-green-50",
    // Points at the standalone E-Learning system (its own layout/sidebar,
    // own database — see prisma/elearning/schema.prisma), not a page under
    // studashboard/** — E-Learning is a separate academic domain, not a
    // Marketplace section (AGENTS.md §1/§45).
    path: "/student/e-learning",
  },
];

// Picks a greeting word based on the current hour. Recomputed on mount (see
// useEffect below) rather than at module load, so it can't go stale across
// a long-lived tab that's left open past midnight/noon/6pm.
const getTimeOfDayGreeting = () => {
  const hour = new Date().getHours();
  if (hour < 12) return "morning";
  if (hour < 18) return "afternoon";
  return "evening";
};

const Page = ({ initialModules = null }: { initialModules?: WorkspaceModules | null }) => {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [destination, setDestination] = useState("");
  const navigationInFlight = useRef(false);
  useEffect(() => { navigationInFlight.current = pending; }, [pending]);
  // A plain per-render value: this page shows a spinner until the session has loaded on the client, so the greeting is never part
  // of the server HTML and can't mismatch (facultydashboard does the same).
  const timeOfDay = getTimeOfDayGreeting();
  const { user, isAuthenticated, isLoading } = useAuth();
  // Module switches per university (roles plan, phase 3). The page brings them from the server, so a card never
  // shows as ready and then changes. Only if that failed are they fetched here; until then, nothing is shown in
  // the cards' place rather than a card that may be wrong. The server refuses switched-off modules anyway.
  const [modules, setModules] = useState<WorkspaceModules | null>(initialModules);
  const [modulesFailed, setModulesFailed] = useState(false);
  useEffect(() => {
    if (!isAuthenticated || initialModules) return;
    let active = true;
    api.get<WorkspaceModules>("/workspace/modules", { timeout: 10000 })
      .then(({ data }) => { if (active) setModules(data); })
      .catch(() => { if (active) setModulesFailed(true); /* show the default cards; each module checks its own switch */ });
    return () => { active = false; };
  }, [isAuthenticated, initialModules]);
  const modulesReady = modules !== null || modulesFailed;
  const stateOf = (module: keyof WorkspaceModules): ModuleState => modules?.[module] ?? "ready";

  useEffect(() => {
    // Defensive fallback only: src/proxy.ts already blocks unauthenticated
    // requests to this route at the server level, so in normal operation
    // this branch never runs. It's here in case the proxy is ever bypassed
    // (e.g. a stale client-side cache) so the page doesn't render
    // logged-out UI.
    if (!isLoading && !isAuthenticated) {
      router.replace("/login");
    }
  }, [isAuthenticated, isLoading, router]);

  // While the session is still resolving, show a lightweight spinner
  // instead of flashing a "Good morning, Student" placeholder that then
  // jumps to the real name a moment later.
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <Loader2 className="animate-spin text-gray-400" size={28} />
      </div>
    );
  }

  const displayName = user?.firstName || "Student";

  return (
    <div className="min-h-screen bg-white font-sans">
      <DashboardNavbar />

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-12 pb-24 sm:pb-12 pt-[50px] sm:pt-[150px]">
        <div className="mb-12">
          <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-2">Good {timeOfDay}, {displayName}</h1>
          <p className="text-gray-500">Select a workspace to continue.</p>
        </div>

        {/* Workspace Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 w-full" aria-busy={!modulesReady}>
          {!modulesReady && [0, 1].map((n) => (
            <div key={n} aria-hidden="true" className="min-h-[240px] sm:min-h-[260px] rounded-[20px] bg-gray-50 animate-pulse" />
          ))}
          {modulesReady && workspaces
            .filter((workspace) => stateOf(workspace.module) !== "off")
            .map((workspace) => {
            const Icon = workspace.icon;
            if (stateOf(workspace.module) === "setting-up") {
              return (
                <div
                  key={workspace.id}
                  aria-disabled="true"
                  className="relative overflow-hidden p-6 sm:p-8 min-h-[240px] sm:min-h-[260px] rounded-[20px] border border-dashed border-gray-200 bg-gray-50"
                >
                  <div className="w-14 h-14 bg-gray-100 text-gray-400 rounded-xl flex items-center justify-center mb-6">
                    <Icon size={31} className="text-gray-400" />
                  </div>
                  <h3 className="text-2xl font-semibold text-gray-700 mb-3">{workspace.title}</h3>
                  <p className="text-md text-gray-500 leading-relaxed">Your school is still setting this up. You&apos;ll be able to open it once your school is ready.</p>
                </div>
              );
            }
            return (
              <button
                type="button"
                key={workspace.id}
                disabled={pending}
                aria-busy={pending && destination === workspace.path}
                onClick={() => { if (pending || navigationInFlight.current) return; navigationInFlight.current = true; setDestination(workspace.path); startTransition(() => router.push(workspace.path)); }}
                className="workspace-entry text-left focus-visible:outline-2 focus-visible:outline-blue-600 relative overflow-hidden p-6 sm:p-8 min-h-[240px] sm:min-h-[260px] border border-transparent rounded-[20px] shadow-[0_2px_8px_rgba(16,24,40,0.07)] hover:border-transparent hover:shadow-[0_6px_14px_rgba(16,24,40,0.10)] transition-all cursor-pointer group"
              >
                <div className="pointer-events-none absolute top-3 right-4 opacity-0 group-hover:opacity-100 transition-all duration-300 transform group-hover:translate-x-2">
                  <Icon size={120} className="text-gray-200" />
                </div>
                <div className={`w-14 h-14 ${workspace.bgColor} ${workspace.color} workspace-entry-icon ${pending && destination === workspace.path ? "is-pending" : ""} rounded-xl flex items-center justify-center mb-6 shadow-[0_2px_6px_rgba(16,24,40,0.04)]`}>
                  <Icon size={31} className={workspace.color} />
                </div>
                <h3 className="text-2xl font-semibold text-gray-900 mb-3 group-hover:text-blue-600 transition">
                  {workspace.title}
                </h3>
                <p className="text-md text-gray-500 leading-relaxed">{workspace.description}</p>
                {pending && destination === workspace.path && <span role="status" className="sr-only">Opening {workspace.title}…</span>}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default Page;

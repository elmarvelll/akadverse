"use client";
import { Fragment } from "react";
import { CalendarDays, LayoutDashboard, ListChecks, Sparkles, Users, type LucideIcon } from "lucide-react";
import { WorkspaceButton } from "@/features/productivity-layer/workspace/WorkspaceNavigation";
import type { WorkspaceSelection } from "@/services/productivity-layer/shared/workspace/navigation";

// `group` prints a heading above the first item of each run, as in the E-Learning sidebar.
const items: { section: WorkspaceSelection["section"]; label: string; icon: LucideIcon; group?: string }[] = [
  { section: "today", label: "Today", icon: LayoutDashboard },
  { section: "schedule", label: "Schedule Manager", icon: CalendarDays, group: "Planning" },
  { section: "tasks", label: "To-do List", icon: ListChecks, group: "Planning" },
  { section: "habits", label: "Habit Tracker", icon: Sparkles, group: "Planning" },
  { section: "buddy", label: "Buddy System", icon: Users, group: "Community" },
];

export function WorkspaceSections({ active, onSelect }: { active: WorkspaceSelection["section"]; onSelect?: () => void }) {
  return <nav aria-label="Workspace navigation">{items.map(({ section, label, icon: Icon, group }, index) => <Fragment key={section}>
    {group && group !== items[index - 1]?.group && <p className="nav-group"><span>{group}</span></p>}
    <WorkspaceButton className={"nav-item " + (active === section ? "selected" : "")} title={label} aria-label={label} selected={active === section} section={section} onClick={onSelect}><Icon size={18} aria-hidden="true"/><span>{label}</span></WorkspaceButton>
  </Fragment>)}</nav>;
}

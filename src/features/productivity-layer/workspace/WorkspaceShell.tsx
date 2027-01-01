"use client";
import { useEffect, useState, type ReactNode } from "react";
import { peekStudent } from "@/features/productivity-layer/client";
import { type Student } from "@/services/productivity-layer/shared/schedule/domain";
import { WorkspaceSections } from "@/features/productivity-layer/workspace/WorkspaceSections";
import { Icon } from "@/features/productivity-layer/workspace/Design";
import type { WorkspaceSelection } from "@/services/productivity-layer/shared/workspace/navigation";
import { SidebarBackLink } from "@/components/sidebar-back-link";
import { PanelLeftClose, PanelLeftOpen } from "lucide-react";
import { AssistantPanel } from "@/features/productivity-layer/assistant/AssistantPanel";
import { AccountTools } from "@/features/productivity-layer/AccountTools";
import { SaveNotificationRegion } from "@/features/productivity-layer/SaveNotifications";

// Shell proportions adapted from ProductivityPortal.
export function WorkspaceShell({ active, children }: { active: WorkspaceSelection["section"]; children: ReactNode }) {
  const [collapsed, setCollapsed] = useState(false), [open, setOpen] = useState(false);
  const [student, setStudent] = useState<Student | undefined>(() => peekStudent());
  useEffect(() => {
    let active = true;
    const refresh = () => { const current = peekStudent(); if (active && current) { setStudent(current); } };
    refresh();
    const visible = () => { if (document.visibilityState === "visible") refresh(); };
    const escape = (event: KeyboardEvent) => { if (event.key === "Escape") setOpen(false); };
    const resized = () => { if (window.innerWidth > 760) setOpen(false); };
    window.addEventListener("productivity:context-ready", refresh); window.addEventListener("focus", refresh); document.addEventListener("visibilitychange", visible); window.addEventListener("keydown", escape); window.addEventListener("resize", resized);
    return () => { active = false; window.removeEventListener("productivity:context-ready", refresh); window.removeEventListener("focus", refresh); document.removeEventListener("visibilitychange", visible); window.removeEventListener("keydown", escape); window.removeEventListener("resize", resized); };
  }, []);
  const initials = student?.name.split(" ").slice(0, 2).map(word => word[0]).join("") || "P";
  return <div className={`productivity-workspace ${collapsed ? "sidebar-collapsed" : ""} ${open ? "navigation-open" : ""}`}>
    <button type="button" className="skip-navigation" onClick={() => document.getElementById("workspace-content")?.focus()}>Skip to content</button>
    <header className="prod-topbar"><div className="portal-identity"><button type="button" className="mobile-menu" aria-label={open ? "Close navigation" : "Open navigation"} aria-expanded={open} aria-controls="workspace-sidebar" onClick={() => setOpen(value => !value)}><Icon name="menu"/></button><span className="portal-avatar">{initials}</span><div><strong>{student?.name || "Your workspace"}</strong><span className="portal-tag">Productivity Layer</span><small>Your time. Your priorities.</small></div></div><div className="portal-top-right"><AccountTools /></div></header>
    {open && <button className="navigation-backdrop" aria-label="Close navigation" onClick={() => setOpen(false)}/>}
    {/* Laid out like the E-Learning sidebar (src/features/e-learning/shared/components/Sidebar.tsx): keep the two in step. */}
    <aside className="prod-sidebar" id="workspace-sidebar">
      <div className="prod-sidebar-scroll">
        <SidebarBackLink href="/student/dashboard" label="Back to Home" className="sidebar-back" />
        <WorkspaceSections active={active} onSelect={() => setOpen(false)} />
      </div>
      <div className="prod-sidebar-footer">
        <button type="button" className="nav-item" aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"} title={collapsed ? "Expand sidebar" : undefined} aria-expanded={!collapsed} onClick={() => setCollapsed(value => !value)}>
          {collapsed ? <PanelLeftOpen size={18} aria-hidden="true"/> : <PanelLeftClose size={18} aria-hidden="true"/>}<span>Collapse</span>
        </button>
      </div>
    </aside>
    <div className="prod-main" id="workspace-content" tabIndex={-1} inert={open}><SaveNotificationRegion />{children}</div>
    {student && <AssistantPanel key={student.id} ownerId={student.id} studentName={student.name} />}
  </div>;
}

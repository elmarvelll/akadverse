// src/features/e-learning/shared/components/nav-config.ts
//
// One nav tree per role, matching AGENTS.md §11 (student), §16 (faculty,
// plus the conditional Level Adviser section), §21 (HOD), §25 (DAPU).
// Dean/VC have no functionality yet (§29) so they get no sidebar at all —
// their single placeholder page says so instead.
//
// Kept as plain data (no component imports beyond icon components) so the
// server-side layout can pick the right tree without needing to be a
// client component itself — only Sidebar.tsx (which renders this and needs
// expand/collapse state + the active-route highlight) is "use client".

import type { LucideIcon } from "lucide-react";
import {
  LayoutDashboard,
  BookOpen,
  FileText,
  ClipboardList,
  History,
  ListChecks,
  UserCheck,
  CheckCircle2,
  BarChart3,
  CalendarClock,
  CalendarCheck2,
  Library,
  Settings,
  Megaphone,
  Users,
} from "lucide-react";
import ClassroomKidsIcon from "@/features/e-learning/shared/components/icons/ClassroomKidsIcon";

// Where each role's dashboard lives. The header's AkadVerse logo uses this (always the CURRENT role's dashboard), and so do the nav
// trees below, so the two can never disagree. Dean/VC have no dashboard yet (§29): their single placeholder page is their "home".
export const DASHBOARD_HREF = {
  student: "/student/e-learning",
  faculty: "/faculty/dashboard",
  hod: "/hod/e-learning",
  dapu: "/dapu/e-learning",
  dean: "/e-learning/dean",
  vc: "/e-learning/vc",
} as const;

// Remembers the desktop sidebar's collapsed/expanded choice ("collapsed" | "expanded"). Written by Shell.tsx, read by
// layout.tsx. Defined here, not in Shell.tsx: a server component importing a value from a "use client" module gets a
// client reference, not the string.
export const SIDEBAR_COOKIE = "elearning-sidebar";

// Shown in the header's role badge and the sidebar's profile footer.
export const ROLE_LABELS: Record<string, string> = {
  student: "Student",
  faculty: "Faculty",
  hod: "HOD",
  dapu: "DAPU",
  dean: "Dean",
  vc: "VC",
};

export function getDashboardHref(role: keyof typeof DASHBOARD_HREF): string {
  return DASHBOARD_HREF[role];
}

// Students and faculty reach E-Learning from their Akadverse hub (/studashboard, /facultydashboard), so the sidebar
// opens with a way back to it. A student's DASHBOARD_HREF is E-Learning's own dashboard, so their hub is spelled out
// here. HOD/DAPU have no hub — their E-Learning dashboard IS their home — so they get no back link.
export function getBackLink(role: keyof typeof DASHBOARD_HREF): { label: string; href: string } | null {
  if (role === "student") return { label: "Back to Home", href: "/student/dashboard" };
  if (role === "faculty") return { label: "Back to dashboard", href: DASHBOARD_HREF.faculty };
  return null;
}

export interface NavLeaf {
  label: string;
  // A leaf with `children` (and no link of its own) is a nested group, e.g. Course Control inside Academic Essentials.
  href?: string;
  icon?: LucideIcon;
  children?: NavLeaf[];
}

export interface NavSection {
  label: string;
  icon: LucideIcon;
  // Optional heading the sidebar prints above the first section of each run with the same group ("Learning", "Records").
  group?: string;
  // A section with no `href` and no `children` isn't valid — every section
  // is either a direct link (Dashboard) or an expandable group (Study Zone).
  href?: string;
  // A direct link that should also stay highlighted on the pages below it (Study Zone -> one course's workspace).
  activeOnSubpaths?: boolean;
  children?: NavLeaf[];
}

export function getStudentNav(): NavSection[] {
  return [
    { label: "Dashboard", icon: LayoutDashboard, href: "/student/e-learning" },
    { label: "Academic Calendar & Updates", icon: CalendarClock, href: "/e-learning/academic-updates" },
    {
      label: "Academic Essentials",
      group: "Learning",
      icon: BookOpen,
      children: [
        {
          label: "Course Control",
          icon: ListChecks,
          children: [
            { label: "Course Registration", href: "/student/e-learning/course-control/registration" },
            { label: "Add / Drop Course", href: "/student/e-learning/course-control/add-drop" },
            { label: "Registration Status", href: "/student/e-learning/course-control/registration-status" },
          ],
        },
        { label: "My Learning", icon: BookOpen, href: "/student/e-learning/my-learning" },
      ],
    },
    { label: "Study Zone", group: "Learning", icon: Library, href: "/student/e-learning/study-zone", activeOnSubpaths: true },
    { label: "Revisions", group: "Learning", icon: History, href: "/student/e-learning/revisions", activeOnSubpaths: true },
    { label: "Classroom", group: "Learning", icon: ClassroomKidsIcon, href: "/student/e-learning/classroom", activeOnSubpaths: true },
  ];
}

export function getFacultyNav(isLevelAdviser: boolean): NavSection[] {
  const nav: NavSection[] = [
    { label: "Overview", icon: LayoutDashboard, href: "/faculty/e-learning" },
    { label: "Academic Calendar & Updates", icon: CalendarClock, href: "/e-learning/academic-updates" },
    { label: "My Subjects", group: "Teaching", icon: BookOpen, href: "/faculty/e-learning/my-subjects" },
    { label: "Classroom", group: "Teaching", icon: ClassroomKidsIcon, href: "/faculty/e-learning/classroom", activeOnSubpaths: true },
    { label: "Results Record", group: "Teaching", icon: FileText, href: "/faculty/e-learning/results" },
  ];

  // Only shown when the faculty member's profile actually carries the
  // responsibility (AGENTS.md §16/§20) — never just because they're
  // faculty.
  if (isLevelAdviser) {
    nav.push({
      label: "Level Adviser",
      group: "Advising",
      icon: UserCheck,
      children: [
        { label: "Course Registrations", href: "/faculty/e-learning/level-adviser/registrations" },
        { label: "Approvals", href: "/faculty/e-learning/level-adviser/approvals" },
      ],
    });
  }

  return nav;
}

export function getHodNav(): NavSection[] {
  return [
    { label: "Dashboard", icon: LayoutDashboard, href: DASHBOARD_HREF.hod },
    { label: "Academic Calendar & Updates", icon: CalendarClock, href: "/e-learning/academic-updates" },
    { label: "View Course Structures", group: "Department", icon: ClipboardList, href: "/hod/e-learning/curriculum" },
    {
      label: "Assignments",
      group: "Department",
      icon: ClipboardList,
      children: [
        { label: "Assign Lecturers", href: "/hod/e-learning/assignments/lecturers" },
        { label: "Assign Level Advisers", href: "/hod/e-learning/assignments/level-advisers" },
        { label: "Assignment History", href: "/hod/e-learning/assignments/history", icon: History },
      ],
    },
    {
      label: "Approvals",
      group: "Review",
      icon: CheckCircle2,
      children: [
        { label: "Course Registration", href: "/hod/e-learning/approvals/course-registration" },
        { label: "Result Upload", href: "/hod/e-learning/approvals/result-upload" },
        { label: "Lecturer Sign-ups", href: "/hod/e-learning/staff" },
      ],
    },
    {
      label: "Results",
      group: "Review",
      icon: BarChart3,
      children: [
        { label: "By Level", href: "/hod/e-learning/results/by-level" },
        { label: "By Course", href: "/hod/e-learning/results/by-course" },
        { label: "By Student", href: "/hod/e-learning/results/by-student" },
      ],
    },
  ];
}

export function getDapuNav(): NavSection[] {
  return [
    { label: "Overview", group: "Overview", icon: LayoutDashboard, href: DASHBOARD_HREF.dapu },
    { label: "Sessions & Semesters", group: "Academic Setup", icon: CalendarCheck2, href: "/dapu/e-learning/sessions-semesters" },
    { label: "Heads of Department", group: "Academic Setup", icon: UserCheck, href: "/dapu/e-learning/hods" },
    { label: "Course Management", group: "Academic Configuration", icon: BookOpen, href: "/dapu/e-learning/course-management" },
    { label: "Curriculum Management", group: "Academic Configuration", icon: Library, href: "/dapu/e-learning/curriculum-management" },
    { label: "Calendar & Timeline", group: "Academic Operations", icon: CalendarClock, href: "/dapu/e-learning/calendar-timelines" },
    { label: "Timetables", group: "Academic Operations", icon: CalendarCheck2, href: "/dapu/e-learning/timetables" },
    { label: "Applications & Requests", group: "Academic Operations", icon: ClipboardList, href: "/dapu/e-learning/applications-approvals" },
    { label: "Announcements", group: "Academic Operations", icon: Megaphone, href: "/dapu/e-learning/announcements" },
    { label: "Configuration Panel", group: "Administration", icon: Settings, href: "/dapu/e-learning/academic-policies" },
    { label: "Teams", group: "Administration", icon: Users, href: "/dapu/e-learning/teams" },
  ];
}

export function dapuRouteLabel(pathname: string): string {
  const match = getDapuNav().filter(item => item.href && (pathname === item.href || (item.href !== DASHBOARD_HREF.dapu && pathname.startsWith(`${item.href}/`)))).sort((a, b) => b.href!.length - a.href!.length)[0];
  if (pathname.startsWith("/dapu/e-learning/timetable/")) return "Timetables";
  if (pathname.startsWith("/dapu/e-learning/timeframes/")) return "Calendar & Timeline";
  if (pathname.startsWith("/dapu/e-learning/programmes") || pathname.startsWith("/dapu/e-learning/settings")) return "Configuration Panel";
  if (pathname.startsWith("/dapu/e-learning/course-structure")) return "Curriculum Management";
  return match?.label ?? "Overview";
}

// Dean/VC intentionally have no nav (AGENTS.md §29) — exported mainly so
// Sidebar.tsx's role switch stays exhaustive and obviously-on-purpose
// rather than silently falling through to an empty array.
export function getDeanNav(): NavSection[] {
  return [];
}

export function getVcNav(): NavSection[] {
  return [];
}

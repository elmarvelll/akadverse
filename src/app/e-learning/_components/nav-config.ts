// src/app/e-learning/_components/nav-config.ts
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
  CircleCheckBig,
  UserCheck,
  CheckCircle2,
  BarChart3,
  Inbox,
  SendHorizontal,
  CalendarClock,
  CalendarCheck2,
  Library,
} from "lucide-react";
import ClassroomKidsIcon from "./icons/ClassroomKidsIcon";

// Where each role's dashboard lives. The header's AkadVerse logo uses this (always the CURRENT role's dashboard), and so do the nav
// trees below, so the two can never disagree. Dean/VC have no dashboard yet (§29): their single placeholder page is their "home".
export const DASHBOARD_HREF = {
  student: "/e-learning/student/dashboard",
  faculty: "/facultydashboard",
  hod: "/e-learning/hod/dashboard",
  dapu: "/e-learning/dapu/dashboard",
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
  if (role === "student") return { label: "Back to Home", href: "/studashboard" };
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
    { label: "Dashboard", icon: LayoutDashboard, href: "/e-learning/student/dashboard" },
    {
      label: "Academic Essentials",
      group: "Learning",
      icon: BookOpen,
      children: [
        {
          label: "Course Control",
          icon: ListChecks,
          children: [
            { label: "Course Registration", href: "/e-learning/student/course-control/registration" },
            { label: "Add / Drop Course", href: "/e-learning/student/course-control/add-drop" },
            { label: "Registration Status", href: "/e-learning/student/course-control/registration-status" },
          ],
        },
        { label: "My Learning", icon: BookOpen, href: "/e-learning/student/my-learning" },
      ],
    },
    { label: "Study Zone", group: "Learning", icon: Library, href: "/e-learning/student/study-zone", activeOnSubpaths: true },
    { label: "Revisions", group: "Learning", icon: History, href: "/e-learning/student/revisions", activeOnSubpaths: true },
    { label: "Classroom", group: "Learning", icon: ClassroomKidsIcon, href: "/e-learning/student/classroom", activeOnSubpaths: true },
  ];
}

export function getFacultyNav(isLevelAdviser: boolean): NavSection[] {
  const nav: NavSection[] = [
    { label: "Overview", icon: LayoutDashboard, href: "/e-learning/faculty/dashboard" },
    { label: "My Subjects", group: "Teaching", icon: BookOpen, href: "/e-learning/faculty/my-subjects" },
    { label: "Classroom", group: "Teaching", icon: ClassroomKidsIcon, href: "/e-learning/faculty/classroom", activeOnSubpaths: true },
    { label: "Results Record", group: "Teaching", icon: FileText, href: "/e-learning/faculty/results" },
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
        { label: "Course Registrations", href: "/e-learning/faculty/level-adviser/registrations" },
        { label: "Approvals", href: "/e-learning/faculty/level-adviser/approvals" },
      ],
    });
  }

  return nav;
}

export function getHodNav(): NavSection[] {
  return [
    { label: "Dashboard", icon: LayoutDashboard, href: DASHBOARD_HREF.hod },
    { label: "View Course Structures", group: "Department", icon: ClipboardList, href: "/e-learning/hod/curriculum" },
    {
      label: "Assignments",
      group: "Department",
      icon: ClipboardList,
      children: [
        { label: "Assign Lecturers", href: "/e-learning/hod/assignments/lecturers" },
        { label: "Assign Level Advisers", href: "/e-learning/hod/assignments/level-advisers" },
        { label: "Assignment History", href: "/e-learning/hod/assignments/history", icon: History },
      ],
    },
    {
      label: "Approvals",
      group: "Review",
      icon: CheckCircle2,
      children: [
        { label: "Course Registration", href: "/e-learning/hod/approvals/course-registration" },
        { label: "Result Upload", href: "/e-learning/hod/approvals/result-upload" },
      ],
    },
    {
      label: "Results",
      group: "Review",
      icon: BarChart3,
      children: [
        { label: "By Level", href: "/e-learning/hod/results/by-level" },
        { label: "By Course", href: "/e-learning/hod/results/by-course" },
        { label: "By Student", href: "/e-learning/hod/results/by-student" },
      ],
    },
  ];
}

export function getDapuNav(): NavSection[] {
  return [
    { label: "Dashboard", icon: LayoutDashboard, href: DASHBOARD_HREF.dapu },
    { label: "Course Structure", group: "Courses", icon: Inbox, href: "/e-learning/dapu/course-structure" },
    { label: "Add Course", group: "Courses", icon: ClipboardList, href: "/e-learning/dapu/add-course" },
    { label: "Review Saved Courses", group: "Courses", icon: CheckCircle2, href: "/e-learning/dapu/course-structure/review" },
    {
      label: "Academic Time Frames",
      group: "Scheduling",
      icon: CalendarClock,
      children: [
        { label: "Course Registration", href: "/e-learning/dapu/timeframes/course-registration" },
        { label: "Result Upload", href: "/e-learning/dapu/timeframes/result-upload" },
        { label: "Result Revalidation", href: "/e-learning/dapu/timeframes/result-revalidation" },
        { label: "Change of Course", href: "/e-learning/dapu/timeframes/change-of-course" },
        { label: "Make-up Application", href: "/e-learning/dapu/timeframes/makeup-application" },
      ],
    },
    {
      label: "Timetable",
      group: "Scheduling",
      icon: CalendarCheck2,
      children: [
        { label: "Review", href: "/e-learning/dapu/timetable/review" },
        { label: "Approve", href: "/e-learning/dapu/timetable/approve", icon: CircleCheckBig },
        { label: "Send to HODs", href: "/e-learning/dapu/timetable/send-to-hods", icon: SendHorizontal },
      ],
    },
  ];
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

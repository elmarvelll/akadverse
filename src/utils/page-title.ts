// src/utils/page-title.ts
//
// The browser-tab title for a URL: "Akadverse | Sign in". Most pages are named after the last part of their address
// (/student/e-learning/my-learning -> "My Learning"); TITLES lists the ones where that reads badly or is ambiguous.
// "*" stands for a dynamic part, such as a course or business id.

const APP_NAME = "Akadverse";

const TITLES: Record<string, string> = {
  "/login": "Sign in",
  "/signup": "Sign up",
  "/forgot-password": "Reset your password",
  "/student/dashboard": "Student Dashboard",
  "/faculty/dashboard": "Faculty Dashboard",
  "/super-admin/dashboard": "Admin Dashboard",

  "/e-learning/dean": "Dean Portal",
  "/e-learning/vc": "VC Portal",
  "/dapu/e-learning": "Overview",
  "/dapu/e-learning/academic-policies": "Configuration Panel",
  "/dapu/e-learning/calendar-timelines": "Calendar & Timeline",
  "/dapu/e-learning/applications-approvals": "Applications & Requests",
  "/dapu/e-learning/teams": "Teams",
  "/dapu/e-learning/ai-ingestion": "Lecture Note AI Processing",
  "/dapu/e-learning/course-structure/review": "Review Saved Courses",
  "/dapu/e-learning/timeframes/change-of-course": "Change of Course Timeframe",
  "/dapu/e-learning/timeframes/course-registration": "Course Registration Timeframe",
  "/dapu/e-learning/timeframes/makeup-application": "Make-up Application Timeframe",
  "/dapu/e-learning/timeframes/result-revalidation": "Result Revalidation Timeframe",
  "/dapu/e-learning/timeframes/result-upload": "Result Upload Timeframe",
  "/dapu/e-learning/timetable/approve": "Approve Timetable",
  "/dapu/e-learning/timetable/review": "Review Timetable",
  "/dapu/e-learning/timetable/send-to-hods": "Send to HODs",
  "/faculty/e-learning": "E-Learning Overview",
  "/faculty/e-learning/classroom/*": "Classroom Session",
  "/faculty/e-learning/my-subjects/*": "Subject",
  "/faculty/e-learning/results": "Results Record",
  "/faculty/e-learning/results/*": "Course Results",
  "/faculty/e-learning/level-adviser/approvals": "Level Adviser Approvals",
  "/faculty/e-learning/level-adviser/registrations": "Course Registrations",
  "/hod/e-learning": "HOD Dashboard",
  "/hod/e-learning/curriculum": "Course Structures",
  "/hod/e-learning/curriculum/*": "Course Structure",
  "/hod/e-learning/approvals/course-registration": "Course Registration Approvals",
  "/hod/e-learning/approvals/result-upload": "Result Upload Approvals",
  "/hod/e-learning/assignments/history": "Assignment History",
  "/hod/e-learning/assignments/lecturers": "Assign Lecturers",
  "/hod/e-learning/assignments/level-advisers": "Assign Level Advisers",
  "/hod/e-learning/results/by-course": "Results by Course",
  "/hod/e-learning/results/by-level": "Results by Level",
  "/hod/e-learning/results/by-student": "Results by Student",
  "/student/e-learning": "E-Learning Dashboard",
  "/student/e-learning/classroom/*": "Classroom Session",
  "/student/e-learning/course-control/add-drop": "Add / Drop Course",
  "/student/e-learning/my-courses": "My Courses",
  "/student/e-learning/course-control/registration": "Course Registration",
  "/student/e-learning/my-learning/*": "Course",

  "/marketplace/business/*": "Business",
  "/marketplace/business/*/analytics": "Business Analytics",
  "/marketplace/business/*/orders": "Business Orders",
  "/marketplace/business/*/products": "Business Products",
  "/marketplace/business/*/products/create": "Create Product",
  "/marketplace/business/*/products/*/edit": "Edit Product",
  "/marketplace/business/create": "Create Your Business",
  "/marketplace/deliverer": "Delivery Dashboard",
  "/marketplace/deliverer/apply": "Become a Deliverer",
  "/student/marketplace/explore": "Explore Marketplace",
  "/student/marketplace/orders": "Your Orders",
  "/marketplace/vendor/*": "Vendor",
  "/marketplace/vendor/apply": "Become a School Vendor",
  "/marketplace/vendor-dashboard/*": "Vendor Profile",
  "/marketplace/vendor-dashboard/*/orders": "Vendor Orders",
  "/marketplace/vendor-dashboard/*/products": "Vendor Products",
  "/marketplace/vendor-dashboard/*/products/create": "Create Product",
  "/marketplace/vendor-dashboard/*/products/*/edit": "Edit Product",
  "/marketplace/vendor-dashboard/*/sides": "Vendor Sides",

  "/institution-admin": "Institution Admin",
  "/institution-admin/structure": "Colleges & Departments",
  "/institution-admin/semesters": "Semester Names",
  "/institution-admin/students": "Students",
  "/institution-admin/staff-directory": "Staff",
  "/institution-admin/audit-log": "Audit Log",
  "/institution-admin/team": "Team",
  "/institution-admin/configuration": "Configuration Panel",

  "/super-admin/marketplace": "Marketplace Admin",
  "/super-admin/marketplace/businesses/*": "Business",
  "/super-admin/marketplace/businesses/*/pricing": "Delivery & Pricing",
  "/super-admin/marketplace/deliverers": "Deliverer Applications",
  "/super-admin/marketplace/deliverers/assignments": "Deliverer Assignments",
  "/super-admin/marketplace/deliveries/assign": "Assign Deliveries",
  "/super-admin/marketplace/deliveries/businesses": "Business Deliveries",
  "/super-admin/marketplace/deliveries/businesses/assign": "Assign Business Deliveries",
  "/super-admin/marketplace/deliveries/vendors": "Vendor Deliveries",
  "/super-admin/marketplace/dropoffs": "Drop-offs",
  "/super-admin/marketplace/products/*": "Product",
  "/super-admin/marketplace/settings": "Marketplace Settings",
  "/super-admin/marketplace/users/*": "User",
};

const humanize = (slug: string) =>
  slug
    .split("-")
    .map((word) => (word === "ai" ? "AI" : word.charAt(0).toUpperCase() + word.slice(1)))
    .join(" ")
    .replace(/^E Learning$/, "E-Learning");

// `params` are the route's dynamic values (from useParams), so an id never ends up in the title.
export function getPageTitle(pathname: string, params: Record<string, string | string[] | undefined> = {}): string {
  const ids = new Set(Object.values(params).flat());
  const parts = pathname.split("/").filter(Boolean).map((part) => (ids.has(part) ? "*" : part));
  const named = parts.findLast((part) => part !== "*");
  const page = TITLES[`/${parts.join("/")}`] ?? (named && humanize(named));
  return page ? `${APP_NAME} | ${page}` : APP_NAME;
}

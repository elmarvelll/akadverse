// src/lib/page-title.ts
//
// The browser-tab title for a URL: "Akadverse | Sign in". Most pages are named after the last part of their address
// (/e-learning/student/my-learning -> "My Learning"); TITLES lists the ones where that reads badly or is ambiguous.
// "*" stands for a dynamic part, such as a course or business id.

const APP_NAME = "Akadverse";

const TITLES: Record<string, string> = {
  "/login": "Sign in",
  "/signup": "Sign up",
  "/forgot-password": "Reset your password",
  "/studashboard": "Student Dashboard",
  "/facultydashboard": "Faculty Dashboard",
  "/admindashboard": "Admin Dashboard",

  "/e-learning/dean": "Dean Portal",
  "/e-learning/vc": "VC Portal",
  "/e-learning/dapu/dashboard": "DAPU Dashboard",
  "/e-learning/dapu/ai-ingestion": "Lecture Note AI Processing",
  "/e-learning/dapu/course-structure/review": "Review Saved Courses",
  "/e-learning/dapu/timeframes/change-of-course": "Change of Course Timeframe",
  "/e-learning/dapu/timeframes/course-registration": "Course Registration Timeframe",
  "/e-learning/dapu/timeframes/makeup-application": "Make-up Application Timeframe",
  "/e-learning/dapu/timeframes/result-revalidation": "Result Revalidation Timeframe",
  "/e-learning/dapu/timeframes/result-upload": "Result Upload Timeframe",
  "/e-learning/dapu/timetable/approve": "Approve Timetable",
  "/e-learning/dapu/timetable/review": "Review Timetable",
  "/e-learning/dapu/timetable/send-to-hods": "Send to HODs",
  "/e-learning/faculty/dashboard": "E-Learning Overview",
  "/e-learning/faculty/classroom/*": "Classroom Session",
  "/e-learning/faculty/my-subjects/*": "Subject",
  "/e-learning/faculty/results": "Results Record",
  "/e-learning/faculty/results/*": "Course Results",
  "/e-learning/faculty/level-adviser/approvals": "Level Adviser Approvals",
  "/e-learning/faculty/level-adviser/registrations": "Course Registrations",
  "/e-learning/hod/dashboard": "HOD Dashboard",
  "/e-learning/hod/curriculum": "Course Structures",
  "/e-learning/hod/curriculum/*": "Course Structure",
  "/e-learning/hod/approvals/course-registration": "Course Registration Approvals",
  "/e-learning/hod/approvals/result-upload": "Result Upload Approvals",
  "/e-learning/hod/assignments/history": "Assignment History",
  "/e-learning/hod/assignments/lecturers": "Assign Lecturers",
  "/e-learning/hod/assignments/level-advisers": "Assign Level Advisers",
  "/e-learning/hod/results/by-course": "Results by Course",
  "/e-learning/hod/results/by-level": "Results by Level",
  "/e-learning/hod/results/by-student": "Results by Student",
  "/e-learning/student/dashboard": "E-Learning Dashboard",
  "/e-learning/student/classroom/*": "Classroom Session",
  "/e-learning/student/course-control/add-drop": "Add / Drop Course",
  "/e-learning/student/course-control/registration": "Course Registration",
  "/e-learning/student/my-learning/*": "Course",

  "/studashboard/marketplace/business/*": "Business",
  "/studashboard/marketplace/business/*/analytics": "Business Analytics",
  "/studashboard/marketplace/business/*/orders": "Business Orders",
  "/studashboard/marketplace/business/*/products": "Business Products",
  "/studashboard/marketplace/business/*/products/create": "Create Product",
  "/studashboard/marketplace/business/*/products/*/edit": "Edit Product",
  "/studashboard/marketplace/business/create": "Create Your Business",
  "/studashboard/marketplace/deliverer": "Delivery Dashboard",
  "/studashboard/marketplace/deliverer/apply": "Become a Deliverer",
  "/studashboard/marketplace/explore": "Explore Marketplace",
  "/studashboard/marketplace/orders": "Your Orders",
  "/studashboard/marketplace/vendor/*": "Vendor",
  "/studashboard/marketplace/vendor/apply": "Become a School Vendor",
  "/studashboard/marketplace/vendor-dashboard/*": "Vendor Profile",
  "/studashboard/marketplace/vendor-dashboard/*/orders": "Vendor Orders",
  "/studashboard/marketplace/vendor-dashboard/*/products": "Vendor Products",
  "/studashboard/marketplace/vendor-dashboard/*/products/create": "Create Product",
  "/studashboard/marketplace/vendor-dashboard/*/products/*/edit": "Edit Product",
  "/studashboard/marketplace/vendor-dashboard/*/sides": "Vendor Sides",

  "/studashboard/admin/marketplace": "Marketplace Admin",
  "/studashboard/admin/marketplace/businesses/*": "Business",
  "/studashboard/admin/marketplace/businesses/*/pricing": "Delivery & Pricing",
  "/studashboard/admin/marketplace/deliverers": "Deliverer Applications",
  "/studashboard/admin/marketplace/deliverers/assignments": "Deliverer Assignments",
  "/studashboard/admin/marketplace/deliveries/assign": "Assign Deliveries",
  "/studashboard/admin/marketplace/deliveries/businesses": "Business Deliveries",
  "/studashboard/admin/marketplace/deliveries/businesses/assign": "Assign Business Deliveries",
  "/studashboard/admin/marketplace/deliveries/vendors": "Vendor Deliveries",
  "/studashboard/admin/marketplace/dropoffs": "Drop-offs",
  "/studashboard/admin/marketplace/products/*": "Product",
  "/studashboard/admin/marketplace/settings": "Marketplace Settings",
  "/studashboard/admin/marketplace/users/*": "User",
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

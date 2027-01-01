// Compatibility URLs use temporary redirects during rollout. Next preserves queries and methods.
export const LEGACY_REDIRECTS = [
  ...["student", "faculty", "hod", "dapu"].flatMap(role => [
    { source: `/e-learning/${role}/dashboard`, destination: `/${role}/e-learning`, permanent: false },
    { source: `/e-learning/${role}/:path*`, destination: `/${role}/e-learning/:path*`, permanent: false },
  ]),
  ...["vendor-dashboard", "vendor", "business", "deliverer"].map(area => ({
    source: `/studashboard/marketplace/${area}/:path*`, destination: `/marketplace/${area}/:path*`, permanent: false,
  })),
  { source: "/studashboard/marketplace/:path*", destination: "/student/marketplace/:path*", permanent: false },
  { source: "/studashboard/admin", destination: "/super-admin/dashboard", permanent: false },
  { source: "/studashboard/admin/:path*", destination: "/super-admin/:path*", permanent: false },
  { source: "/studashboard", destination: "/student/dashboard", permanent: false },
  { source: "/studashboard/:path*", destination: "/student/:path*", permanent: false },
  { source: "/facultydashboard", destination: "/faculty/dashboard", permanent: false },
  { source: "/admindashboard", destination: "/super-admin/dashboard", permanent: false },
  { source: "/admin", destination: "/super-admin/dashboard", permanent: false },
  { source: "/admin/overview", destination: "/super-admin/dashboard", permanent: false },
  { source: "/admin/:path*", destination: "/super-admin/:path*", permanent: false },
  { source: "/super-admin/overview", destination: "/super-admin/dashboard", permanent: false },
  { source: "/super-admin", destination: "/super-admin/dashboard", permanent: false },
  ...["student", "faculty", "hod", "dapu"].map(role => ({
    source: `/${role}`, destination: role === "hod" || role === "dapu" ? `/${role}/e-learning` : `/${role}/dashboard`, permanent: false,
  })),
  // Staff approvals was a page of its own; old emails still link to it.
  { source: "/institution-admin/staff", destination: "/institution-admin/staff-directory", permanent: false },
  { source: "/dashboard", destination: "/", permanent: false },
];

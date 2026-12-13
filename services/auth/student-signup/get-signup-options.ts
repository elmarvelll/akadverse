// services/auth/student-signup/get-signup-options.ts
//
// What the sign-up form's dropdowns offer. Public: it only lists academic names, no personal data.

import { getSignupOptions } from "@/services/e-learning/student/signup-academics";

export async function getStudentSignupOptions() {
  return getSignupOptions();
}

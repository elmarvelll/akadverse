// src/services/e-learning/shared/roles.ts
//
// The four academic roles. Admin access is a separate permission. Kept apart from auth.ts so code that runs
// outside a request (the tenancy clients, scripts) can use them without loading next-auth.

export const ELEARNING_ROLES = ["student", "faculty", "hod", "dapu"] as const;
export type ElearningRole = (typeof ELEARNING_ROLES)[number];

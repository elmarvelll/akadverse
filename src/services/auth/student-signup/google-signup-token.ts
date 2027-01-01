// Compatibility import for existing student signup callers. Identity tokens are role-independent.
export { createGoogleSignupToken, readGoogleSignupToken, type GoogleSignupIdentity } from "@/services/auth/google-signup/google-signup-token";

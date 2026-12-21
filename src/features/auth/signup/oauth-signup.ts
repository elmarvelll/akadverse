export type SignupOAuthProvider = "google" | "microsoft";
export const signupOAuthProviders = {
  google: { name: "Google", providerId: "google", tokenField: "googleToken", contextPath: "/signup/google-context" },
  microsoft: { name: "Microsoft", providerId: "azure-ad", tokenField: "microsoftToken", contextPath: "/signup/microsoft-context" },
} as const;

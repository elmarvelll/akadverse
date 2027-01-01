// Server-only checks for configured OAuth credentials.
export function hasGoogleCredentials() {
  return !!process.env.GOOGLE_CLIENT_ID?.trim() && !!process.env.GOOGLE_CLIENT_SECRET?.trim();
}

// Microsoft (Entra ID) sign-in is enabled only for ONE named tenant (the university's directory). The multi-tenant
// endpoints ("common", "organizations", "consumers") are refused. The fixed tenant
// is one boundary; verifiedMicrosoftIdentity also requires the email and xms_edov claims.
export function hasMicrosoftCredentials() {
  const tenant = process.env.AZURE_AD_TENANT_ID?.trim().toLowerCase();
  return !!process.env.AZURE_AD_CLIENT_ID?.trim() && !!process.env.AZURE_AD_CLIENT_SECRET?.trim()
    && !!tenant && !["common", "organizations", "consumers"].includes(tenant);
}

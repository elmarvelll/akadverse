// NextAuth returns bounded error codes, not provider/server details. Keep the
// custom login/signup pages informative without exposing raw error parameters.
const messages: Record<string, string> = {
  OAuthSignin: "Sign-in could not start. Please try again or use email and password.",
  OAuthCallback: "Sign-in could not be completed. Please try again.",
  OAuthAccountNotLinked: "Please sign in using the method you originally used for this account.",
  OAuthCreateAccount: "Your sign-in account could not be connected. Please try again.",
  microsoft_unverified: "Microsoft could not confirm a verified university email. Use your university Microsoft account or contact your administrator.",
  microsoft_no_account: "There's no Akadverse account for that Microsoft email yet. Create one first — after that you can sign in with Microsoft.",
  AccessDenied: "This account could not sign in. Please use an eligible account.",
  Configuration: "Sign-in is temporarily unavailable. Please try again later.",
  CredentialsSignin: "That email and password don't match.",
  SessionRequired: "Please sign in to continue.",
  Callback: "Sign-in could not be completed. Please try again.",
  Default: "Sign-in could not be completed. Please try again.",
};

export function authErrorMessage(code: string | null) {
  return code ? Object.hasOwn(messages, code) ? messages[code] : messages.Default : "";
}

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
  // Admin accounts (and disabled ones) can't use Google or Microsoft.
  password_only: "This account can't sign in with Google or Microsoft. Sign in with your email and password instead.",
  SessionRequired: "Please sign in to continue.",
  Callback: "Sign-in could not be completed. Please try again.",
  Default: "Sign-in could not be completed. Please try again.",
};

export const WRONG_DETAILS_MESSAGE = "That email and password don't match.";
export const SERVER_ERROR_MESSAGE = "Something went wrong on our side. Please try again in a moment.";

// The email-and-password form. `authorize()` returning null is the only thing that gives
// "CredentialsSignin": wrong details, no such account, no password, a disabled or a
// locked account all look the same, so the message never says which. Any other code
// means the server failed (authorize threw, for example the database was unreachable).
export function credentialsErrorMessage(code: string | null | undefined): string {
  if (!code) return "";
  return code === "CredentialsSignin" ? WRONG_DETAILS_MESSAGE : SERVER_ERROR_MESSAGE;
}

export function authErrorMessage(code: string | null) {
  return code ? Object.hasOwn(messages, code) ? messages[code] : messages.Default : "";
}

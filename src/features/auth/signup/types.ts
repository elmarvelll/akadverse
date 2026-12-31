// Which part of sign-up is on screen; the page uses it to switch the heading and hide the role, institution and Google options.
// "confirm" is their details from the university's list, after the code.
export type SignupStep = "details" | "otp" | "confirm";

/** Which list the person is on, and so which sign-up address they use. */
export type SignupKind = "student" | "staff";

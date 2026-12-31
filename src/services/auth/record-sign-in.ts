import { prisma } from "@/lib/database/prisma";

const RECORDED = ["student", "faculty", "hod", "dapu"];

/** Saves that a student or lecturer signed in, for their page in the institution admin area. Never stops the sign-in. */
export async function recordSignIn(user: { id: string; role: string }, provider: string | undefined) {
  if (!RECORDED.includes(user.role)) return;
  try {
    await prisma.signIn.create({ data: { userId: user.id, method: provider === "google" ? "Google" : provider === "azure-ad" ? "Microsoft" : "password" } });
  } catch (error) { console.error("[auth] sign-in not recorded", error instanceof Error ? error.name : "Unknown"); }
}

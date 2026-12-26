"use server";

// Assign / Change Level Advisor. The HOD's identity and department are re-derived from the
// session on the server; programmeId/level/sessionId/facultyUserId from the form are only
// hints and are all re-validated against that department in the service.

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireElearningRole, requireHodProfile } from "@/services/e-learning/shared/auth";
import { ServiceError } from "@/lib/service-error";
import { addLevelAdvisor, applyCarryOver, unassignLevelAdvisor } from "@/services/e-learning/level-advisory/appointments.service";
import { requireAcademicContext } from "@/services/e-learning/tenancy/context";

const PAGE = "/hod/e-learning/assignments/level-advisers";
const field = (fd: FormData, k: string) => String(fd.get(k) ?? "");

export async function assignLevelAdvisorAction(fd: FormData) {
  const hod = await requireElearningRole(["hod"]).then(requireHodProfile);
  const sessionId = field(fd, "session");
  let outcome: string;
  try {
    const r = await addLevelAdvisor(await requireAcademicContext(), hod, {
      programmeId: field(fd, "programme"),
      level: Number(field(fd, "level")),
      academicSessionId: sessionId,
      facultyUserId: field(fd, "facultyUserId"),
    });
    outcome = `ok=${encodeURIComponent(r.changed ? "Level adviser added." : "No change: that lecturer already advises this level.")}`;
  } catch (e) {
    if (!(e instanceof ServiceError)) throw e;
    outcome = `error=${encodeURIComponent(e.message)}`;
  }
  revalidatePath(PAGE);
  // Keep the HOD's filters so the page doesn't reset after assigning.
  const q = new URLSearchParams({ session: sessionId });
  if (field(fd, "fProgramme")) q.set("programme", field(fd, "fProgramme"));
  if (field(fd, "fLevel")) q.set("level", field(fd, "fLevel"));
  redirect(`${PAGE}?${q.toString()}&${outcome}`);
}

export async function unassignLevelAdvisorAction(fd: FormData) {
  const hod = await requireElearningRole(["hod"]).then(requireHodProfile);
  let outcome: string;
  try {
    const r = await unassignLevelAdvisor(await requireAcademicContext(), hod, field(fd, "assignmentId"), field(fd, "expectedFacultyUserId"));
    const moved = r.movedToHod ? ` This level now has no adviser, so ${r.movedToHod} waiting registration${r.movedToHod === 1 ? "" : "s"} moved to you.` : "";
    outcome = `ok=${encodeURIComponent(`Level adviser removed. Their lecturer account and course assignments are unchanged.${moved}`)}`;
  } catch (e) {
    if (!(e instanceof ServiceError)) throw e;
    outcome = `error=${encodeURIComponent(e.message)}`;
  }
  revalidatePath(PAGE);
  revalidatePath("/faculty/e-learning");
  const q = new URLSearchParams({ session: field(fd, "session") });
  if (field(fd, "fProgramme")) q.set("programme", field(fd, "fProgramme"));
  if (field(fd, "fLevel")) q.set("level", field(fd, "fLevel"));
  redirect(`${PAGE}?${q.toString()}&${outcome}`);
}

export async function applyCarryOverAction(fd: FormData) {
  const hod = await requireElearningRole(["hod"]).then(requireHodProfile);
  const sessionId = field(fd, "session");
  let outcome: string;
  try {
    const r = await applyCarryOver(await requireAcademicContext(), hod, sessionId);
    outcome = `ok=${encodeURIComponent(`Kept ${r.carried} adviser${r.carried === 1 ? "" : "s"} from last session.${r.skipped ? ` ${r.skipped} couldn't carry over.` : ""}`)}`;
  } catch (e) {
    if (!(e instanceof ServiceError)) throw e;
    outcome = `error=${encodeURIComponent(e.message)}`;
  }
  revalidatePath(PAGE);
  revalidatePath("/faculty/e-learning");
  redirect(`${PAGE}?${new URLSearchParams({ session: sessionId })}&${outcome}`);
}

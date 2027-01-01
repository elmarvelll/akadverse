"use server";
import { requireAcademicContext } from "@/services/e-learning/tenancy/context";
import { saveAcademicAnnouncement, markAnnouncementRead } from "@/services/e-learning/academic-operations/announcements";
import { revalidatePath } from "next/cache";
import { ServiceError } from "@/lib/service-error";
export async function announcementAction(_previous: { error?: string; message?: string }, form: FormData): Promise<{ error?: string; message?: string }> {
  try {
    const ctx = await requireAcademicContext();
    const get = (key: string) => String(form.get(key) ?? "");
    if (get("action") === "read") await markAnnouncementRead(ctx, get("id"));
    else {
      const ids = (key: string) => form.getAll(key).map(String).filter(Boolean);
      await saveAcademicAnnouncement(ctx, { id: get("id") || undefined, expectedUpdatedAt: get("updatedAt") || undefined, sessionId: get("sessionId"), semesterId: get("semesterId"), title: get("title"), body: get("body"), audience: ctx.role === "faculty" ? "STUDENT" : get("audience"), publish: get("publication") === "publish", archive: get("publication") === "archive", reason: "Academic announcement", targeting: { allocationIds: ids("allocationIds"), departmentIds: ids("departmentIds"), programmeIds: ids("programmeIds"), courseIds: ids("courseIds"), levels: ids("levels").map(Number) } });
    }
    for (const path of ["/student/e-learning", "/faculty/e-learning", "/dapu/e-learning", "/e-learning/academic-updates"]) revalidatePath(path, "layout");
    return { message: String(form.get("action")) === "read" ? "Marked as read." : "Announcement saved." };
  } catch (error) { return { error: error instanceof ServiceError ? error.message : "The announcement could not be saved. Please try again." }; }
}

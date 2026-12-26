"use server";
import { revalidatePath } from "next/cache";
import { requireElearningRole } from "@/services/e-learning/shared/auth";
import { retryReviewedTask } from "@/services/e-learning/ai-ingest/worker";
import { requireAcademicContext } from "@/services/e-learning/tenancy/context";
export async function retryTaskAction(data: FormData) {
  await requireElearningRole(["dapu"]);
  const id = data.get("taskId");
  if (typeof id !== "string" || !id || id.length > 100) return;
  await retryReviewedTask(await requireAcademicContext(), id);
  revalidatePath("/dapu/e-learning/ai-ingestion");
}

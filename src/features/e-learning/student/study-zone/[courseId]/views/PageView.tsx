import "katex/dist/katex.min.css";
// src/features/e-learning/student/study-zone/[courseId]/views/PageView.tsx
//
// One course's study workspace (week tabs · document viewer · Stuart). Authorization: the course must be in THIS
// student's APPROVED registration for the current session/semester — otherwise the page doesn't exist for them.

import { notFound } from "next/navigation";
import { requireElearningRole, requireStudentProfile } from "@/services/e-learning/shared/auth";
import { getCurrentAcademicContext } from "@/services/e-learning/shared/academic-calendar";
import { requireAcademicContext } from "@/services/e-learning/tenancy/context";
import { getStudyWorkspace } from "@/services/e-learning/learning-materials/study-zone.service";
import { learningAiFlags } from "@/services/e-learning/learning-ai/flags";
import StudyWorkspace from "@/features/e-learning/student/study-zone/components/StudyWorkspace";
import BackToStudyZone from "@/features/e-learning/student/study-zone/components/BackToStudyZone";

export default async function StudyWorkspacePage({ params }: { params: Promise<{ courseId: string }> }) {
  const { courseId } = await params;
  const session = await requireElearningRole(["student"]);
  await requireStudentProfile(session);
  const scope = await requireAcademicContext(["student"]);
  const ctx = await getCurrentAcademicContext(scope);
  if (!ctx?.session || !ctx.semester) notFound();

  const data = await getStudyWorkspace(scope, session.user.id, ctx, courseId);
  if (!data) notFound();
  const { course, weeks } = data;

  if (weeks.length === 0) {
    return (
      <div className="space-y-4">
        <div className="flex items-center gap-3">
          <BackToStudyZone />
          <h1 className="min-w-0 truncate text-base font-semibold text-gray-900">
            <span className="font-bold text-blue-800">{course.code}</span> — {course.title}
          </h1>
        </div>
        <div className="rounded-2xl border border-gray-200 bg-white p-8 text-center">
          <p className="text-sm font-semibold text-gray-900">This course has no study materials yet.</p>
          <p className="mt-1 text-sm text-gray-800">Materials will appear here once lecturers are assigned and upload them.</p>
        </div>
      </div>
    );
  }

  return <StudyWorkspace course={course} weeks={weeks} learningEnabled={learningAiFlags().AI_V2_ENABLED} />;
}

import { getAcademicTree } from "../academic-structure/ccmas-reference.service";
import type { AcademicScope } from "../tenancy/context";


/** One structure read and grouped counts serve both the checklist and Overview. */
export async function loadAcademicFoundation(scope: AcademicScope) {
  const [tree, courseCounts, curriculumCounts] = await Promise.all([
    getAcademicTree(scope),
    scope.db.course.groupBy({ by: ["isActive"], _count: true }),
    scope.db.curriculum.groupBy({ by: ["status", "isActive"], _count: true }),
  ]);
  const departments = tree.flatMap(college => college.departments);
  const programmes = departments.flatMap(department => department.programmes);
  return {
    tree, departments, programmes,
    colleges: tree.length,
    activeCourses: courseCounts.filter(row => row.isActive).reduce((sum, row) => sum + row._count, 0),
    courses: courseCounts.reduce((sum, row) => sum + row._count, 0),
    activePublished: curriculumCounts.filter(row => row.status === "PUBLISHED" && row.isActive).reduce((sum, row) => sum + row._count, 0),
    published: curriculumCounts.filter(row => row.status === "PUBLISHED").reduce((sum, row) => sum + row._count, 0),
  };
}
export type AcademicFoundation = Awaited<ReturnType<typeof loadAcademicFoundation>>;

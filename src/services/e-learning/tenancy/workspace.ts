import { cache } from "react";
import { elearningDb } from "@/lib/database/elearning";


export interface WorkspaceState { isReady: boolean; semesterNames: string[] }

export const readWorkspace = cache(async (institutionId: string): Promise<WorkspaceState> =>
  (async () => {
    const row = await elearningDb.academicWorkspace.findUnique({
      where: { institutionId }, select: { isReady: true, semesterNames: true },
    });
    return row ?? { isReady: false, semesterNames: [] };
  })(),
);

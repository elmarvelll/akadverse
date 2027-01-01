import { Suspense } from "react";
import { redirect } from "next/navigation";

import ElearningLayout from "@/features/e-learning/shared/layouts/views/Layout";
import { DapuAcademicProvider, DapuAcademicStateUpdate, DapuPageFrame } from "@/features/e-learning/dapu/components/AcademicContext";
import { getDapuFrontendData } from "@/features/e-learning/dapu/frontend-data";
import { requireElearningRole } from "@/services/e-learning/shared/auth";
import { ServiceError } from "@/lib/service-error";

async function AcademicState() {
  const { state } = await getDapuFrontendData();
  return (
    <DapuAcademicStateUpdate state={state} />
  );
}

export default async function DapuLayout({ children }: { children: React.ReactNode }) {
  const access = await requireElearningRole(["dapu"]).catch(error => {
    if (error instanceof ServiceError && error.status === 401) redirect("/login");
    if (error instanceof ServiceError && error.status === 403) return null;
    throw error;
  });
  if (!access) return (
    <ElearningLayout>
      {children}
    </ElearningLayout>);
  return (
    <DapuAcademicProvider>
      <ElearningLayout>
        <Suspense fallback={null}>
          <AcademicState />
        </Suspense>
        <DapuPageFrame>
          {children}
        </DapuPageFrame>
      </ElearningLayout>
    </DapuAcademicProvider>
  );
}

import Link from "next/link";
import { getDapuFrontendData } from "../frontend-data";
export default async function AcademicOperationsLayout({ children }: { children: React.ReactNode }) {
  const { readiness } = await getDapuFrontendData();
  if (!readiness.canAccessAcademicOperations) return <section className="space-y-4 rounded-2xl border border-amber-200 bg-amber-50 p-6 text-amber-950"><h1 className="text-lg font-semibold">Academic Operations is locked</h1><ul className="list-disc space-y-1 pl-5 text-sm">{readiness.missing.slice(0, 12).map(reason => <li key={reason}>{reason}</li>)}</ul><Link href="/dapu/e-learning/sessions-semesters" className="inline-block text-sm font-semibold underline">Open Sessions &amp; Semesters</Link></section>;
  return children;
}

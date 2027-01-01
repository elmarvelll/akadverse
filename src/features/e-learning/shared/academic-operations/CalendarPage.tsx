import { Dropdown } from "@/components/dropdown";
import { requireAcademicContext } from "@/services/e-learning/tenancy/context";
import { publicAcademicUpdates } from "@/services/e-learning/academic-operations/service";
import CalendarDocument from "./CalendarDocument";
import RefreshAcademicData from "./RefreshAcademicData";
import { panel, PageHeading } from "./PageParts";
export default async function CalendarPage({ searchParams }: { searchParams: Promise<{ session?: string; semester?: string }> }) {
  const ctx = await requireAcademicContext();
  const query = await searchParams;
  const data = await publicAcademicUpdates(ctx, ctx.role, query.session, query.semester);
  const sessions = await ctx.db.academicSession.findMany({ orderBy: { startYear: "desc" }, take: 100, select: { id: true, name: true } });
  const semesters = data.session ? await ctx.db.semester.findMany({ where: { academicSessionId: data.session.id }, orderBy: { sequence: "asc" } }) : [];
  const calendar = data.calendar;
  return <div className="space-y-6"><RefreshAcademicData/><PageHeading title="Academic Calendar" description="The official academic calendar published by DAPU, with previous sessions preserved."/><form method="get" className={`${panel} flex flex-wrap gap-3`}><label className="text-sm">Session<Dropdown name="session" defaultValue={data.session?.id ?? ""} options={[{value:"",label:"Current session"},...sessions.map(s=>({value:s.id,label:s.name}))]}/></label><label className="text-sm">Semester<Dropdown name="semester" defaultValue={query.semester ?? ""} options={[{value:"",label:"Current / session calendar"},...semesters.map(s=>({value:s.id,label:s.name}))]}/></label><button className="rounded border px-3 py-2 text-sm">View calendar</button></form>{calendar ? <section className={`${panel} space-y-4`}><h2 className="font-semibold">{calendar.title}</h2><p className="text-sm text-gray-500">{data.session?.name} · {semesters.find(s=>s.id===calendar.semesterId)?.name ?? "Session-wide"} · Version {calendar.version}</p><p className="text-xs text-gray-500">Updated {new Date(calendar.updatedAt).toLocaleString()}</p>{calendar.documentPath ? <CalendarDocument id={calendar.id} name={calendar.documentName ?? `Academic-calendar.${calendar.documentPath.split(".").pop()}`}/> : <p>No document has been published for this calendar.</p>}</section> : <p className={panel}>No published academic calendar is available for this period.</p>}</div>;
}

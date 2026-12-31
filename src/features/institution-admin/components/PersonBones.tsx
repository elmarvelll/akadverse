// A student's or lecturer's page, and the page for editing them, while they are being read: the same cards, headings and
// labels as the real ones (Student- and StaffDetailsSection, -EditSection), with grey placeholders only for their own details.
import { Bone } from "@/components/skeletons";
import { PAGE_HREF } from "./pages";
import { BackLink, Card, Page } from "./ui";

export const STUDENT_ACTIVITY = "Sign-ins, course registrations, and changes your university made, newest first.";
export const STAFF_ACTIVITY = "Sign-ins, materials they uploaded, what they did as HOD or DAPU, and changes your university made, newest first.";
const DETAILS = ["First name", "Last name", "Other names", "School email", "Matric no", "Reg no", "College", "Department", "Programme", "Level", "Year of admission", "Added to the list", "Signed up", "Last sign-in"];
const STAFF_DETAILS = ["First name", "Last name", "Other names", "School email", "Staff ID", "Role", "College", "Department", "Added to the list", "Signed up", "Last sign-in"];

export function ActivityBones() {
  return (
    <div aria-hidden className="divide-y divide-gray-200">
      {[0, 1, 2].map((row) => (
        <div key={row} className="flex items-center gap-4 py-4">
          <Bone className="size-12 shrink-0" />
          <div className="min-w-0 flex-1"><Bone className="my-0.5 h-4 w-32" /><Bone className="my-0.5 mt-1.5 h-4 w-48 max-w-full" /></div>
          <Bone className="hidden h-4 w-32 shrink-0 sm:block" />
        </div>
      ))}
    </div>
  );
}

interface DetailsShape { back: { href: string; label: string }; details: string[]; courses: string; about: string; buttons: string[] }
function DetailsBones({ back, details, courses, about, buttons }: DetailsShape) {
  return (
    // One block, so the loading region's spacing doesn't reach the link.
    <div>
      <BackLink href={back.href}>{back.label}</BackLink>
      <Page title={<Bone className="my-1 h-6 w-72 max-w-full sm:my-[5px] sm:h-8" />} description={<span className="flex h-6 items-center"><Bone className="h-5 w-64 max-w-full" /></span>}
        side={<div aria-hidden data-below={buttons.length > 2 || undefined} className={`flex shrink-0 gap-2.5 ${buttons.length > 2 ? "max-sm:w-full" : ""}`}>{buttons.map((width) => <Bone key={width} className={`h-10 ${width}`} />)}</div>}>
        <Card id="details" title="Details" side={<Bone className="h-7 w-24 !rounded-full" />}>
          <div className="grid gap-x-8 gap-y-5 py-5 sm:grid-cols-2 lg:grid-cols-3">
            {details.map((label, index) => (
              <div key={label} className="min-w-0"><p className="text-sm text-gray-500">{label}</p><Bone className={`mb-1 mt-2 h-4 max-w-full ${["w-28", "w-40", "w-32"][index % 3]}`} /></div>
            ))}
          </div>
        </Card>
        <Card id="courses" title={courses}>
          <div aria-hidden className="py-5">
            <div className="flex h-7 items-center"><Bone className="h-5 w-48" /></div>
            <div className="mt-3 space-y-2">{["w-64", "w-56", "w-72"].map((width) => <Bone key={width} className={`h-4 max-w-full ${width}`} />)}</div>
          </div>
        </Card>
        <Card id="activity" title="Activity" description={about}><ActivityBones /></Card>
      </Page>
    </div>
  );
}
export const StudentDetailsBones = () => <DetailsBones back={{ href: PAGE_HREF.students, label: "All students" }} details={DETAILS} courses="Course registrations" about={STUDENT_ACTIVITY} buttons={["w-[83px]", "w-[66px]"]} />;
export const StaffDetailsBones = () => <DetailsBones back={{ href: PAGE_HREF.directory, label: "All staff" }} details={STAFF_DETAILS} courses="Courses they teach" about={STAFF_ACTIVITY} buttons={["w-[121px]", "w-[83px]", "w-[66px]"]} />;

function FieldBone({ label, hint = false, wide = false }: { label: string; hint?: boolean; wide?: boolean }) {
  return (
    <div className={wide ? "sm:col-span-2" : ""}>
      <p className="text-sm font-medium text-gray-800">{label}</p>
      <Bone className="mt-1.5 h-[42px] w-full" />
      {hint && <Bone className="mt-2 h-3 w-40" />}
    </div>
  );
}

export function StudentEditBones({ id }: { id: string }) {
  return (
    <div>
      <BackLink href={`${PAGE_HREF.students}/${id}`}>Student details</BackLink>
      <Page title="Edit student" description={<span className="flex h-6 items-center"><Bone className="h-5 w-48" /></span>}>
        <Card id="personal" title="Personal details">
          <div className="grid gap-x-6 gap-y-5 py-6 sm:grid-cols-2">
            <FieldBone label="First name" /><FieldBone label="Last name" /><FieldBone label="Other names" hint /><FieldBone label="School email" hint />
          </div>
        </Card>
        <Card id="academic" title="Academic details">
          <div className="grid gap-x-6 gap-y-5 py-6 sm:grid-cols-2">
            <FieldBone label="Matric no" /><FieldBone label="Reg no" hint /><FieldBone label="Programme" wide /><FieldBone label="Year of admission" /><FieldBone label="Level" />
          </div>
        </Card>
        <div aria-hidden className="flex justify-end gap-2.5"><Bone className="h-10 w-[86px]" /><Bone className="h-10 w-[130px]" /></div>
      </Page>
    </div>
  );
}

export function StaffEditBones({ id }: { id: string }) {
  return (
    <div>
      <BackLink href={`${PAGE_HREF.directory}/${id}`}>Lecturer details</BackLink>
      <Page title="Edit lecturer" description={<span className="flex h-6 items-center"><Bone className="h-5 w-48" /></span>}>
        <Card id="personal" title="Personal details">
          <div className="grid gap-x-6 gap-y-5 py-6 sm:grid-cols-2">
            <FieldBone label="First name" /><FieldBone label="Last name" /><FieldBone label="Other names" hint /><FieldBone label="School email" hint />
          </div>
        </Card>
        <Card id="work" title="Work details">
          <div className="grid gap-x-6 gap-y-5 py-6 sm:grid-cols-2"><FieldBone label="Staff ID" /><FieldBone label="Department" /></div>
        </Card>
        <div aria-hidden className="flex justify-end gap-2.5"><Bone className="h-10 w-[86px]" /><Bone className="h-10 w-[130px]" /></div>
      </Page>
    </div>
  );
}

"use client";
// The page for correcting one student's details. Saving goes back to their page.
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { isAxiosError } from "axios";
import { UserX } from "lucide-react";
import api from "@/lib/http/axios";
import { Dropdown } from "@/components/dropdown";
import { LoadingRegion } from "@/components/skeletons";
import { toast } from "@/components/toast";
import type { StudentForEdit } from "@/services/institutions/school-admin/student-edit.service";
import { PAGE_HREF } from "./pages";
import { StudentEditBones } from "./PersonBones";
import { BackLink, Busy, Card, Empty, Field, LoadFailed, Page, Problem, inputClass, loadFailed, messageOf, primaryButton, secondaryButton } from "./ui";

type Form = StudentForEdit["student"];

export default function StudentEditSection({ id }: { id: string }) {
  const router = useRouter();
  const url = `/institution-admin/students/${id}`, page = `${PAGE_HREF.students}/${id}`;
  const [loaded, setLoaded] = useState<StudentForEdit | null>(null);
  const [form, setForm] = useState<Form | null>(null);
  const [failed, setFailed] = useState<"gone" | "error" | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [problem, setProblem] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let left = false;
    api.get<StudentForEdit>(url, { params: { for: "edit" } })
      .then(({ data }) => { if (left) return; setLoaded(data); setForm(data.student); })
      .catch((err) => { if (left) return; if (isAxiosError(err) && err.response?.status === 404) { setFailed("gone"); return; } setFailed("error"); loadFailed("this student", err); });
    return () => { left = true; };
  }, [url, attempt]);

  if (failed) return (
    <><BackLink href={PAGE_HREF.students}>All students</BackLink><Card id="student" title="Edit student">{failed === "gone" ? <Empty icon={UserX} title="This student isn't on your list">They may have been deleted.</Empty> : <LoadFailed onRetry={() => { setFailed(null); setAttempt(attempt + 1); }} />}</Card></>
  );
  if (!form || !loaded) return <LoadingRegion label="Loading student"><StudentEditBones id={id} /></LoadingRegion>;

  async function save(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true); setProblem("");
    try {
      await api.patch(url, form);
      toast.success("Student saved", { id: "person", description: `${form!.firstName} ${form!.lastName}'s details are up to date.` });
      router.push(page);
    } catch (err) { setProblem(messageOf(err)); setBusy(false); }
  }

  const levels = loaded.programmes.find((item) => item.id === form.programmeId)?.levels ?? [];
  const text = (key: keyof Form, label: string, { hint, ...input }: { hint?: string } & React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <Field id={`student-${key}`} label={label} hint={hint}>
      <input id={`student-${key}`} aria-describedby={hint ? `student-${key}-hint` : undefined} autoComplete="off" className={inputClass} {...input}
        value={form[key]} onChange={(event) => setForm({ ...form, [key]: event.target.value })} />
    </Field>
  );
  const saved = loaded.student;

  return (
    <>
      <BackLink href={page}>Student details</BackLink>
      <form onSubmit={save} noValidate>
        <Page title="Edit student" description={[saved.firstName, saved.otherNames, saved.lastName].filter(Boolean).join(" ")}>
          <Card id="personal" title="Personal details">
            <div className="grid gap-x-6 gap-y-5 py-6 sm:grid-cols-2">
              {text("firstName", "First name", { maxLength: 60 })}
              {text("lastName", "Last name", { maxLength: 60 })}
              {text("otherNames", "Other names", { hint: "Optional", maxLength: 120 })}
              {text("email", "School email", { type: "email", inputMode: "email", disabled: loaded.signedUp, hint: loaded.signedUp ? "They sign in with this email, so it can't be changed here." : `A new email must end in @${loaded.domain}` })}
            </div>
          </Card>
          <Card id="academic" title="Academic details">
            <div className="grid gap-x-6 gap-y-5 py-6 sm:grid-cols-2">
              {text("matricNumber", "Matric no", { maxLength: 30 })}
              {text("regNumber", "Reg no", { hint: "One of the two numbers is enough.", maxLength: 30 })}
              <div className="sm:col-span-2">
                <Field id="student-programme" label="Programme">
                  <Dropdown id="student-programme" aria-label="Programme" search value={form.programmeId} options={loaded.programmes.map((item) => ({ value: item.id, label: item.name, keywords: item.code }))}
                    onChange={(programmeId) => {
                      // A shorter programme may not have the level they were in.
                      const next = loaded.programmes.find((item) => item.id === programmeId)!.levels;
                      setForm({ ...form, programmeId, level: next.includes(Number(form.level)) ? form.level : "" });
                    }} />
                </Field>
              </div>
              {text("admissionYear", "Year of admission", { inputMode: "numeric", maxLength: 4 })}
              <Field id="student-level" label="Level">
                <Dropdown id="student-level" aria-label="Level" placeholder="Choose a level" value={form.level} options={levels.map((level) => ({ value: String(level), label: `${level} Level` }))} onChange={(level) => setForm({ ...form, level })} />
              </Field>
            </div>
          </Card>
          <Problem>{problem}</Problem>
          <div className="flex flex-wrap justify-end gap-2.5">
            <Link href={page} className={secondaryButton}>Cancel</Link>
            <button type="submit" className={primaryButton} disabled={busy}>{busy ? <Busy>Saving…</Busy> : "Save changes"}</button>
          </div>
        </Page>
      </form>
    </>
  );
}

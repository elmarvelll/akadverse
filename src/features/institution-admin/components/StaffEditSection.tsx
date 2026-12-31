"use client";
// The page for correcting one lecturer's details. Saving goes back to their page.
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { isAxiosError } from "axios";
import { UserX } from "lucide-react";
import api from "@/lib/http/axios";
import { Dropdown } from "@/components/dropdown";
import { LoadingRegion } from "@/components/skeletons";
import { toast } from "@/components/toast";
import type { StaffForEdit } from "@/services/institutions/school-admin/staff-edit.service";
import { PAGE_HREF } from "./pages";
import { StaffEditBones } from "./PersonBones";
import { BackLink, Busy, Card, Empty, Field, LoadFailed, Page, Problem, inputClass, loadFailed, messageOf, primaryButton, secondaryButton } from "./ui";

type Form = StaffForEdit["staff"];

export default function StaffEditSection({ id }: { id: string }) {
  const router = useRouter();
  const url = `/institution-admin/staff-list/${id}`, page = `${PAGE_HREF.directory}/${id}`;
  const [loaded, setLoaded] = useState<StaffForEdit | null>(null);
  const [form, setForm] = useState<Form | null>(null);
  const [failed, setFailed] = useState<"gone" | "error" | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [problem, setProblem] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let left = false;
    api.get<StaffForEdit>(url, { params: { for: "edit" } })
      .then(({ data }) => { if (left) return; setLoaded(data); setForm(data.staff); })
      .catch((err) => { if (left) return; if (isAxiosError(err) && err.response?.status === 404) { setFailed("gone"); return; } setFailed("error"); loadFailed("this lecturer", err); });
    return () => { left = true; };
  }, [url, attempt]);

  if (failed) return (
    <><BackLink href={PAGE_HREF.directory}>All staff</BackLink><Card id="staff" title="Edit lecturer">{failed === "gone" ? <Empty icon={UserX} title="This lecturer isn't on your list">They may have been deleted.</Empty> : <LoadFailed onRetry={() => { setFailed(null); setAttempt(attempt + 1); }} />}</Card></>
  );
  if (!form || !loaded) return <LoadingRegion label="Loading lecturer"><StaffEditBones id={id} /></LoadingRegion>;

  async function save(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true); setProblem("");
    try {
      await api.patch(url, form);
      toast.success("Lecturer saved", { id: "person", description: `${form!.firstName} ${form!.lastName}'s details are up to date.` });
      router.push(page);
    } catch (err) { setProblem(messageOf(err)); setBusy(false); }
  }

  const text = (key: keyof Form, label: string, { hint, ...input }: { hint?: string } & React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <Field id={`staff-${key}`} label={label} hint={hint}>
      <input id={`staff-${key}`} aria-describedby={hint ? `staff-${key}-hint` : undefined} autoComplete="off" className={inputClass} {...input}
        value={form[key]} onChange={(event) => setForm({ ...form, [key]: event.target.value })} />
    </Field>
  );
  const saved = loaded.staff;

  return (
    <>
      <BackLink href={page}>Lecturer details</BackLink>
      <form onSubmit={save} noValidate>
        <Page title="Edit lecturer" description={[saved.firstName, saved.otherNames, saved.lastName].filter(Boolean).join(" ")}>
          <Card id="personal" title="Personal details">
            <div className="grid gap-x-6 gap-y-5 py-6 sm:grid-cols-2">
              {text("firstName", "First name", { maxLength: 60 })}
              {text("lastName", "Last name", { maxLength: 60 })}
              {text("otherNames", "Other names", { hint: "Optional", maxLength: 120 })}
              {text("email", "School email", { type: "email", inputMode: "email", disabled: loaded.signedUp, hint: loaded.signedUp ? "They sign in with this email, so it can't be changed here." : `A new email must end in @${loaded.domain}` })}
            </div>
          </Card>
          <Card id="work" title="Work details">
            <div className="grid gap-x-6 gap-y-5 py-6 sm:grid-cols-2">
              {text("staffId", "Staff ID", { maxLength: 30 })}
              <Field id="staff-department" label="Department">
                <Dropdown id="staff-department" aria-label="Department" search value={form.departmentId} options={loaded.departments.map((item) => ({ value: item.id, label: item.name, keywords: item.code }))} onChange={(departmentId) => setForm({ ...form, departmentId })} />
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

"use client";
import { useState } from "react";
import { Building2 } from "lucide-react";
import { GraduationCapIcon } from "@/components/graduation-cap-icon";
import { OrganizationIcon } from "./icons";
import api from "@/lib/http/axios";
import { toast } from "@/components/toast";
import type { AdminOverview } from "@/services/institutions/school-admin/overview.service";
import { SETUP_LINK } from "./pages";
import { Busy, Card, IconTile, Page, Row, inputClass, messageOf, primaryButton, secondaryButton } from "./ui";

const roles = [
  { key: "student", label: "Students' email domain", example: "students.university.edu", about: "", icon: GraduationCapIcon },
  { key: "faculty", label: "Lecturers' email domain", example: "university.edu", about: "HODs use it too: they are lecturers DAPU appoints", icon: OrganizationIcon },
  { key: "dapu", label: "DAPU's email domain", example: "university.edu", about: "", icon: Building2 },
] as const;

type Domains = AdminOverview["domains"];
const asValues = (domains: Domains) => Object.fromEntries(roles.map(({ key }) => [key, domains[key] ?? ""]));

export default function DomainsSection({ overview, onSaved }: { overview: AdminOverview; onSaved: () => Promise<void> }) {
  const [values, setValues] = useState<Record<string, string>>(() => asValues(overview.domains));
  const [busy, setBusy] = useState("");

  async function run(kind: string, failed: string, work: () => Promise<void>) {
    setBusy(kind);
    try {
      await work();
      await onSaved();
    } catch (err) { toast.error(failed, { id: "domains", description: messageOf(err) }); } finally { setBusy(""); }
  }

  const save = (event: React.FormEvent) => {
    event.preventDefault();
    void run("save", "Email domains not saved", async () => {
      const { data } = await api.put<{ domains: Domains; saved: string[]; requested: string[] }>("/institution-admin/domains", values);
      // A change that needs approval isn't in use yet, so its field goes back to the current domain.
      setValues(asValues(data.domains));
      if (data.requested.length) toast.info("Change sent for approval", { id: "domains", description: `${data.saved.length ? "Your new domains were saved. " : ""}The current domain stays in use until AkadVerse approves the change.` });
      else if (data.saved.length) toast.success("Email domains saved", { id: "domains", description: "New sign-ups use them from now on.", action: overview.institution.stage === "SETUP" ? SETUP_LINK : undefined });
      else toast.info("Nothing to save", { id: "domains", description: "These are already your email domains." });
    });
  };
  const cancel = (key: string) => void run(key, "Change not cancelled", async () => {
    await api.delete(`/institution-admin/domains?role=${key}`);
    toast.success("Change cancelled", { id: "domains", description: "Your current domain stays in use." });
  });

  return (
    <Page title="Email domains" description="The part after @ in the school email each group signs up with.">
      <form onSubmit={save} noValidate>
        <Card id="domains" title="Who signs up with what" description="Use the domains your university gives out emails on. Once a domain is saved, changing it needs AkadVerse's approval."
          side={<button type="submit" className={primaryButton} disabled={!!busy}>{busy === "save" ? <Busy>Saving…</Busy> : "Save email domains"}</button>}>
          <ul>
            {roles.map(({ key, label, example, about, icon }) => {
              const change = overview.domainChanges[key];
              const waiting = change?.status === "PENDING";
              return (
                <Row key={key} wide tile={<IconTile icon={icon} />} title={<label htmlFor={`domain-${key}`}>{label}</label>}
                  about={(about || change) && (
                    <div id={`domain-${key}-hint`} className="space-y-1">
                      {about && <p>{about}</p>}
                      {waiting && <p className="text-amber-800">Waiting for AkadVerse to approve <strong className="font-semibold">{change.domain}</strong>.</p>}
                      {change?.status === "REJECTED" && <p className="text-red-700">AkadVerse didn&apos;t approve <strong className="font-semibold">{change.domain}</strong>: {change.reason}</p>}
                    </div>
                  )}>
                  <input id={`domain-${key}`} aria-describedby={about || change ? `domain-${key}-hint` : undefined} className={inputClass} inputMode="url" autoCapitalize="none" spellCheck={false} placeholder={`e.g. ${example}`}
                    value={values[key]} disabled={waiting || !!busy} onChange={(event) => setValues((current) => ({ ...current, [key]: event.target.value }))} />
                  {waiting && <button type="button" className={`${secondaryButton} mt-2.5`} disabled={!!busy} onClick={() => cancel(key)}>{busy === key ? <Busy>Cancelling…</Busy> : "Cancel change"}</button>}
                </Row>
              );
            })}
          </ul>
        </Card>
      </form>
    </Page>
  );
}

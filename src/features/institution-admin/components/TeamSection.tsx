"use client";
import { useState } from "react";
import api from "@/lib/http/axios";
import { toast } from "@/components/toast";
import type { AdminOverview } from "@/services/institutions/school-admin/overview.service";
import { Busy, Card, Field, Initials, Page, Pill, dangerButton, inputClass, messageOf, primaryButton, secondaryButton } from "./ui";

const status = { active: { label: "Active", color: "green" }, invited: { label: "Invited", color: "orange" }, removed: { label: "Removed", color: "grey" } } as const;

export default function TeamSection({ admins, onSaved }: { admins: AdminOverview["admins"]; onSaved: () => Promise<void> }) {
  const [form, setForm] = useState({ firstName: "", lastName: "", email: "" });
  const [busy, setBusy] = useState("");
  const [devLink, setDevLink] = useState("");
  const [confirming, setConfirming] = useState("");

  async function run(key: string, action: () => Promise<{ devLink?: string } | unknown>, done: { title: string; description: string; failed: string }) {
    setBusy(key); setDevLink("");
    try {
      const result = await action() as { devLink?: string } | undefined;
      toast.success(done.title, { id: "team", description: done.description });
      if (result?.devLink) setDevLink(result.devLink);
      await onSaved();
      return true;
    } catch (err) { toast.error(done.failed, { id: "team", description: messageOf(err) }); return false; } finally { setBusy(""); setConfirming(""); }
  }

  async function invite(event: React.FormEvent) {
    event.preventDefault();
    const ok = await run("invite", async () => (await api.post("/institution-admin/admins", form)).data, { title: "Invitation sent", description: `${form.email.trim()} has 48 hours to use the link.`, failed: "Invitation not sent" });
    if (ok) setForm({ firstName: "", lastName: "", email: "" });
  }

  const members = admins.filter((admin) => admin.status !== "removed").length;
  return (
    <Page title="Team" description="Your university's admins. Everyone here can manage your university's setup.">
      {devLink && <p className="break-all rounded-lg bg-gray-50 p-4 text-xs text-gray-600">Development only: <a className="text-blue-600" href={devLink}>{devLink}</a></p>}
      <Card id="team" title="Admins" description={`${members} ${members === 1 ? "person" : "people"}. There must always be at least one active admin.`}>
        <ul>
          {admins.map((admin) => (
            <li key={admin.id} className="flex flex-wrap items-center gap-x-4 gap-y-3 border-b border-gray-200 py-5 last:border-b-0">
              <Initials name={`${admin.firstName} ${admin.lastName}`} />
              <div className="min-w-0 flex-1 basis-40">
                <h3 className="font-semibold text-gray-900">{admin.firstName} {admin.lastName}{admin.isYou && <span className="ml-2 text-sm font-normal text-gray-500">(you)</span>}</h3>
                <p className="mt-1 break-words text-sm text-gray-600">{admin.email}</p>
              </div>
              <Pill color={status[admin.status].color}>{status[admin.status].label}</Pill>
              {!admin.isYou && admin.status !== "removed" && (
                <div className="flex shrink-0 flex-wrap gap-2.5">
                  {admin.status === "invited" && (
                    <button type="button" className={secondaryButton} disabled={!!busy} onClick={() => void run(`resend-${admin.id}`, async () => (await api.post(`/institution-admin/admins/${admin.id}`, { action: "resend" })).data, { title: "New invitation sent", description: `${admin.email} has 48 hours to use the link. The old one stopped working.`, failed: "Invitation not sent" })}>
                      {busy === `resend-${admin.id}` ? <Busy>Sending…</Busy> : "Resend invite"}
                    </button>
                  )}
                  {confirming === admin.id ? (
                    <>
                      <button type="button" className={dangerButton} disabled={!!busy}
                        onClick={() => void run(`remove-${admin.id}`, async () => (await api.post(`/institution-admin/admins/${admin.id}`, { action: "remove" })).data, { title: "Admin removed", description: `${admin.email} was signed out.`, failed: "Admin not removed" })}>
                        {busy === `remove-${admin.id}` ? <Busy>Removing…</Busy> : "Yes, remove"}
                      </button>
                      <button type="button" className={secondaryButton} onClick={() => setConfirming("")}>Cancel</button>
                    </>
                  ) : (
                    <button type="button" className={secondaryButton} disabled={!!busy} onClick={() => setConfirming(admin.id)}>Remove</button>
                  )}
                </div>
              )}
            </li>
          ))}
        </ul>
      </Card>
      <form onSubmit={invite} noValidate>
        <Card id="invite" title="Invite another admin" description="They get an email with a link to set their password. It works once and expires in 48 hours."
          side={<button type="submit" className={primaryButton} disabled={busy === "invite"}>{busy === "invite" ? <Busy>Sending…</Busy> : "Send invitation"}</button>}>
          <div className="py-5">
            <div className="grid gap-4 sm:grid-cols-3">
              <Field id="invite-first" label="First name">
                <input id="invite-first" placeholder="e.g. Jane" className={inputClass} autoComplete="off" value={form.firstName} onChange={(event) => setForm({ ...form, firstName: event.target.value })} />
              </Field>
              <Field id="invite-last" label="Last name">
                <input id="invite-last" placeholder="e.g. Doe" className={inputClass} autoComplete="off" value={form.lastName} onChange={(event) => setForm({ ...form, lastName: event.target.value })} />
              </Field>
              <Field id="invite-email" label="Email" hint="Not a university address">
                <input id="invite-email" aria-describedby="invite-email-hint" placeholder="e.g. jane.doe@example.com" type="email" inputMode="email" autoCapitalize="none" className={inputClass} value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} />
              </Field>
            </div>
          </div>
        </Card>
      </form>
    </Page>
  );
}

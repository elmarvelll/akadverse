"use client";
import { useState } from "react";
import api from "@/lib/http/axios";
import type { AdminOverview } from "@/services/institutions/school-admin/overview.service";
import { Field, Notice, Section, inputClass, messageOf, primaryButton, secondaryButton } from "./ui";

const statusLabel = { active: "Active", invited: "Invited", removed: "Removed" } as const;

export default function AdminsSection({ admins, onSaved }: { admins: AdminOverview["admins"]; onSaved: () => Promise<void> }) {
  const [form, setForm] = useState({ firstName: "", lastName: "", email: "" });
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [devLink, setDevLink] = useState("");
  const [confirming, setConfirming] = useState("");

  async function run(key: string, action: () => Promise<{ devLink?: string } | unknown>, success: string) {
    setBusy(key); setError(""); setNotice(""); setDevLink("");
    try {
      const result = await action() as { devLink?: string } | undefined;
      setNotice(success);
      if (result?.devLink) setDevLink(result.devLink);
      await onSaved();
      return true;
    } catch (err) { setError(messageOf(err)); return false; } finally { setBusy(""); setConfirming(""); }
  }

  async function invite(event: React.FormEvent) {
    event.preventDefault();
    const ok = await run("invite", async () => (await api.post("/institution-admin/admins", form)).data, `Invitation sent to ${form.email.trim()}. The link works once and expires in 48 hours.`);
    if (ok) setForm({ firstName: "", lastName: "", email: "" });
  }

  return (
    <Section id="admins" title="Institution admins" description="Everyone here can manage your university's setup. Admin accounts use an email that isn't a university address. Your university must always keep at least one active admin.">
      <ul className="divide-y divide-gray-100">
        {admins.map((admin) => (
          <li key={admin.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
            <span>
              <span className="block text-sm font-medium text-gray-900">{admin.firstName} {admin.lastName}{admin.isYou && <span className="ml-2 text-xs text-gray-500">(you)</span>}</span>
              <span className="text-sm text-gray-500">{admin.email} · {statusLabel[admin.status]}</span>
            </span>
            {!admin.isYou && admin.status !== "removed" && (
              <span className="flex flex-wrap gap-2">
                {admin.status === "invited" && (
                  <button type="button" className={secondaryButton} disabled={!!busy} onClick={() => void run(`resend-${admin.id}`, async () => (await api.post(`/institution-admin/admins/${admin.id}`, { action: "resend" })).data, `A new link was sent to ${admin.email}.`)}>
                    {busy === `resend-${admin.id}` ? "Sending…" : "Resend invite"}
                  </button>
                )}
                {confirming === admin.id ? (
                  <>
                    <button type="button" className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-60" disabled={!!busy}
                      onClick={() => void run(`remove-${admin.id}`, async () => (await api.post(`/institution-admin/admins/${admin.id}`, { action: "remove" })).data, `${admin.email} was removed and signed out.`)}>
                      {busy === `remove-${admin.id}` ? "Removing…" : "Yes, remove"}
                    </button>
                    <button type="button" className={secondaryButton} onClick={() => setConfirming("")}>Cancel</button>
                  </>
                ) : (
                  <button type="button" className={secondaryButton} disabled={!!busy} onClick={() => setConfirming(admin.id)}>Remove</button>
                )}
              </span>
            )}
          </li>
        ))}
      </ul>
      <form onSubmit={invite} className="mt-5 space-y-3 rounded-xl bg-gray-50 p-4" noValidate>
        <p className="text-sm font-medium text-gray-800">Invite another admin</p>
        <div className="grid gap-3 sm:grid-cols-3">
          <Field id="invite-first" label="First name" hint="For example Chidi">
            <input id="invite-first" className={inputClass} autoComplete="off" value={form.firstName} onChange={(event) => setForm({ ...form, firstName: event.target.value })} />
          </Field>
          <Field id="invite-last" label="Last name" hint="For example Eze">
            <input id="invite-last" className={inputClass} autoComplete="off" value={form.lastName} onChange={(event) => setForm({ ...form, lastName: event.target.value })} />
          </Field>
          <Field id="invite-email" label="Email" hint="Not a university address, for example chidi.eze@gmail.com">
            <input id="invite-email" type="email" inputMode="email" autoCapitalize="none" className={inputClass} value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} />
          </Field>
        </div>
        <button type="submit" className={primaryButton} disabled={busy === "invite"}>{busy === "invite" ? "Sending…" : "Send invitation"}</button>
      </form>
      <div className="mt-3 space-y-2">
        <Notice kind="error">{error}</Notice>
        <Notice kind="success">{notice}</Notice>
        {devLink && <p className="break-all rounded-lg bg-gray-50 p-3 text-xs text-gray-600">Development only: <a className="text-blue-600" href={devLink}>{devLink}</a></p>}
      </div>
    </Section>
  );
}

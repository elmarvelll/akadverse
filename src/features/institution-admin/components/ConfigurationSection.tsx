"use client";
// The Configuration Panel: the university's details, its modules, opening sign-up, and this admin's emails.
import { useEffect, useRef, useState } from "react";
import axios from "axios";
import { BookOpen, CalendarCheck, Globe, Landmark, Mail, ShieldCheck, Store, type LucideIcon } from "lucide-react";
import api from "@/lib/http/axios";
import { toast } from "@/components/toast";
import type { AdminOverview } from "@/services/institutions/school-admin/overview.service";
import type { SchoolSettings } from "@/services/institutions/school-admin/settings.service";
import SchoolLogo from "./SchoolLogo";
import SignupStage from "./SignupStage";
import ThemeButton from "./ThemeButton";
import { CardBones } from "./Skeletons";
import { Busy, Card, IconTile, LoadFailed, Page, Pill, Row, Toggle, dangerButton, inputClass, loadFailed, messageOf, primaryButton, secondaryButton } from "./ui";

/** Sends one change. Resolves to an error message, or null when it was saved. */
type Save = (change: Record<string, unknown>, reload?: boolean) => Promise<string | null>;

function DetailsCard({ details, save }: { details: SchoolSettings["details"]; save: Save }) {
  const [name, setName] = useState(details.name);
  const [website, setWebsite] = useState(details.website);
  const [busy, setBusy] = useState("");
  const file = useRef<HTMLInputElement>(null);

  async function run(key: string, work: () => Promise<string | null>, done: string, failed: string) {
    setBusy(key);
    const error = await work().catch(messageOf);
    if (error) toast.error(failed, { id: "details", description: error });
    else toast.success(done, { id: "details", description: "Students and staff see it straight away." });
    setBusy("");
  }
  const upload = (chosen: File) => run("logo", async () => {
    const { data } = await api.post<{ uploadUrl: string; path: string }>("/institution-admin/configuration", { action: "logo-upload", mimeType: chosen.type, size: chosen.size });
    await axios.put(data.uploadUrl, chosen, { headers: { "Content-Type": chosen.type } });
    return save({ action: "logo", path: data.path }, true);
  }, "Logo saved", "Logo not saved");

  return (
    <form noValidate onSubmit={(event) => { event.preventDefault(); void run("details", () => save({ action: "details", name, website }, true), "University details saved", "University details not saved"); }}>
      <Card id="details" title="University details" description="Your name is what students and staff choose when they sign up."
        side={<button type="submit" className={primaryButton} disabled={!!busy}>{busy === "details" ? <Busy>Saving…</Busy> : "Save details"}</button>}>
        <ul>
          <Row tile={<SchoolLogo name={details.name} version={details.logo} className="size-12 text-lg" />} title="Logo" about="PNG or JPG, up to 2 MB. A square one looks best.">
            {details.logo && <button type="button" className={secondaryButton} disabled={!!busy} onClick={() => void run("logo", () => save({ action: "logo", path: null }, true), "Logo removed", "Logo not removed")}>Remove</button>}
            <button type="button" className={secondaryButton} disabled={!!busy} onClick={() => file.current?.click()}>{busy === "logo" ? <Busy>Saving…</Busy> : details.logo ? "Change logo" : "Upload logo"}</button>
            <input ref={file} type="file" accept="image/png,image/jpeg" className="hidden" aria-label="Logo file"
              onChange={(event) => { const chosen = event.target.files?.[0]; event.target.value = ""; if (chosen) void upload(chosen); }} />
          </Row>
          <Row wide tile={<IconTile icon={Landmark} />} title={<label htmlFor="school-name">University name</label>} about="Shown on sign-up, in emails and in this area.">
            <input id="school-name" className={inputClass} value={name} maxLength={200} disabled={!!busy} onChange={(event) => setName(event.target.value)} />
          </Row>
          <Row wide tile={<IconTile icon={Globe} />} title={<label htmlFor="school-website">Website</label>} about="Your university's official site.">
            <input id="school-website" className={inputClass} type="url" inputMode="url" autoCapitalize="none" spellCheck={false} placeholder="e.g. https://university.edu" value={website} disabled={!!busy} onChange={(event) => setWebsite(event.target.value)} />
          </Row>
        </ul>
      </Card>
    </form>
  );
}

function ModuleRow({ module, icon, title, about, on, save }: { module: "elearning" | "productivity"; icon: LucideIcon; title: string; about: string; on: boolean; save: Save }) {
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  async function change(next: boolean) {
    setBusy(true); setConfirming(false);
    const error = await save({ action: "module", module, on: next }, true);
    if (error) toast.error(`${title} not changed`, { id: module, description: error });
    else toast.success(`${title} is ${next ? "on" : "off"}`, { id: module, description: next ? "Your students and staff can use it." : "It's hidden from your students and staff." });
    setBusy(false);
  }
  return (
    <Row inline={!confirming} tile={<IconTile icon={icon} />} title={title}
      about={confirming ? `This hides ${title} from everyone at your university. Nothing is deleted.` : about}>
      {confirming ? (
        <>
          <button type="button" className={secondaryButton} onClick={() => setConfirming(false)}>Cancel</button>
          <button type="button" className={dangerButton} onClick={() => void change(false)}>Yes, turn off</button>
        </>
      ) : <Toggle label={title} on={on} busy={busy} onChange={(next) => (next ? void change(true) : setConfirming(true))} />}
    </Row>
  );
}

function EmailsCard({ emails, save }: { emails: SchoolSettings["emails"]; save: Save }) {
  const [busy, setBusy] = useState(false);
  async function change(staffWaiting: boolean) {
    setBusy(true);
    const error = await save({ action: "emails", staffWaiting });
    if (error) toast.error("Email setting not changed", { id: "emails", description: error });
    else toast.success(`Staff approval emails are ${staffWaiting ? "on" : "off"}`, { id: "emails" });
    setBusy(false);
  }
  return (
    <Card id="emails" title="Your email notifications" description="Only for you. Other admins choose their own.">
      <ul>
        <Row inline tile={<IconTile icon={Mail} />} title="Staff waiting for approval"
          about="When a lecturer or DAPU signs up and needs an admin to approve them. The bell at the top shows them either way.">
          <Toggle label="Staff waiting for approval" on={emails.staffWaiting} busy={busy} onChange={(on) => void change(on)} />
        </Row>
        <Row inline tile={<IconTile icon={ShieldCheck} />} title="Account and security" about="Invitations and password links. These are always sent."><Pill color="grey">Always on</Pill></Row>
      </ul>
    </Card>
  );
}

export default function ConfigurationSection({ overview, onSaved }: { overview: AdminOverview; onSaved: () => Promise<void> }) {
  const [settings, setSettings] = useState<SchoolSettings | null>(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let left = false;
    api.get<SchoolSettings>("/institution-admin/configuration").then(({ data }) => { if (left) return; setSettings(data); setFailed(false); }).catch((err) => { if (left) return; setFailed(true); loadFailed("your settings", err); });
    return () => { left = true; };
  }, [attempt]);
  const save: Save = async (change, reload = false) => {
    try { setSettings((await api.post<SchoolSettings>("/institution-admin/configuration", change)).data); } catch (err) { return messageOf(err); }
    // The name, logo and modules also show outside this page. The change is already saved, so a failed reload isn't an error.
    if (reload) await onSaved().catch(() => {});
    return null;
  };

  return (
    <Page title="Configuration Panel" side={<ThemeButton />} description="Your university's details, what it uses on AkadVerse, who can sign up, and the emails you get.">
      {!settings && failed && <LoadFailed onRetry={() => setAttempt(attempt + 1)} />}
      {!settings && !failed && <div role="status" className="space-y-6"><span className="sr-only">Loading…</span><CardBones rows={3} field /><CardBones rows={3} /></div>}
      {settings && (
        <>
          <DetailsCard details={settings.details} save={save} />
          <Card id="modules" title="Modules" description="What your students and staff can use on AkadVerse.">
            <ul>
              <ModuleRow module="elearning" icon={BookOpen} title="E-Learning" about="Courses, registration, results and the study zone." on={settings.modules.elearning} save={save} />
              <ModuleRow module="productivity" icon={CalendarCheck} title="Productivity" about="Schedules, to-do lists, habits and the buddy system." on={settings.modules.productivity} save={save} />
              <Row inline tile={<IconTile icon={Store} />} title="Marketplace" about="Buying, selling and deliveries on campus. Only AkadVerse can turn this on or off.">
                <Pill color={settings.modules.marketplace ? "green" : "grey"}>{settings.modules.marketplace ? "On" : "Off"}</Pill>
              </Row>
            </ul>
          </Card>
          <SignupStage overview={overview} onSaved={onSaved} />
          <EmailsCard emails={settings.emails} save={save} />
        </>
      )}
    </Page>
  );
}

"use client";
import { productivityErrorMessage } from "@/services/productivity-layer/shared/errors";
import { useState } from "react";
import { rpc } from "@/features/productivity-layer/client";
import type { Student } from "@/services/productivity-layer/shared/schedule/domain";
import { Dropdown } from "@/components/dropdown";

export function AccountTools() {
  const [zone, setZone] = useState(""), [email, setEmail] = useState("");
  const [zones, setZones] = useState<string[]>([]), [deviceZone, setDeviceZone] = useState("");
  const [busy, setBusy] = useState(false), [error, setError] = useState("");
  async function prepare() {
    try {
      const context = await rpc<{ student: Student; email: string }>("context");
      const device = Intl.DateTimeFormat().resolvedOptions().timeZone;
      const supported = (Intl as typeof Intl & { supportedValuesOf?: (key: "timeZone") => string[] }).supportedValuesOf?.("timeZone") || ["Africa/Lagos", "Africa/Accra", "Africa/Nairobi", "Europe/London", "America/New_York", "Asia/Kolkata", "Asia/Tokyo", "Australia/Sydney"];
      setZones([...new Set([...supported, context.student.timezone, device, "UTC"])].filter(Boolean).sort());
      setDeviceZone(device); setZone(context.student.timezone); setEmail(context.email); setError("");
    }
    catch (e) { setError(productivityErrorMessage(e, "Account settings could not be loaded or saved. Reload the workspace and try again.")); }
  }
  const label = (value: string) => value.replaceAll("_", " ").replaceAll("/", " / ");
  return <details className="account-tools" onToggle={event => { if (event.currentTarget.open) void prepare(); }}><summary>Account settings</summary><div className="account-tools-panel">
    <p>Signed in as <strong>{email || "Loading account…"}</strong></p>
    <label>Timezone<Dropdown value={zone} disabled={busy} loading={!zone} onChange={setZone} className="mt-1" options={[
      ...(zones.includes(deviceZone) ? [{ value: deviceZone, label: `${label(deviceZone)} (device timezone)`, group: "Suggested" }] : []),
      ...zones.filter(value => value !== deviceZone).map(value => ({ value, label: label(value), group: "Timezones" })),
    ]} /></label>
    <button disabled={busy || !zone} onClick={async () => {
      setBusy(true); setError("");
      try { await rpc("preferences.save", [zone]); } catch (e) { setError(productivityErrorMessage(e, "Account settings could not be loaded or saved. Reload the workspace and try again.")); } finally { setBusy(false); }
    }}>Save timezone</button>
    {error && <p className="error" role="alert">{error}</p>}
  </div></details>;
}

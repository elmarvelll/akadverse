"use client";
import { useState } from "react";
import { CalendarDays, Plus, Trash2 } from "lucide-react";
import api from "@/lib/http/axios";
import { toast } from "@/components/toast";
import { SETUP_LINK } from "./pages";
import { Busy, Card, IconTile, Page, Row, inputClass, messageOf, primaryButton, roundButton, secondaryButton } from "./ui";

export default function SemestersSection({ initial, inSetup, onSaved }: { initial: string[]; inSetup: boolean; onSaved: () => Promise<void> }) {
  const [names, setNames] = useState<string[]>(initial.length ? initial : ["", ""]);
  const [busy, setBusy] = useState(false);

  async function save(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    try {
      await api.put("/institution-admin/semesters", { names: names.map((name) => name.trim()).filter(Boolean) });
      toast.success("Semester names saved", { id: "semesters", description: "DAPU's new sessions will use them.", action: inSetup ? SETUP_LINK : undefined });
      await onSaved();
    } catch (err) { toast.error("Semester names not saved", { id: "semesters", description: messageOf(err) }); } finally { setBusy(false); }
  }

  return (
    <Page title="Semesters" description="What your university calls its semesters.">
      <form onSubmit={save} noValidate>
        <Card id="semesters" title="Your semesters" description="In the order they happen. DAPU's new sessions use these names."
          side={<button type="submit" className={primaryButton} disabled={busy}>{busy ? <Busy>Saving…</Busy> : "Save semester names"}</button>}>
          <ol>
            {names.map((name, index) => (
              <Row key={index} wide tile={<IconTile icon={CalendarDays} />} title={<label htmlFor={`semester-${index}`}>Semester {index + 1}</label>}>
                <div className="flex items-center gap-2.5">
                  <input id={`semester-${index}`} className={inputClass} value={name} maxLength={40} placeholder={`e.g. ${["First", "Second", "Third", "Fourth"][index]} semester`}
                    onChange={(event) => setNames((current) => current.map((item, i) => (i === index ? event.target.value : item)))} />
                  {names.length > 1 && (
                    <button type="button" className={roundButton} title="Remove" aria-label={`Remove semester ${index + 1}`} onClick={() => setNames((current) => current.filter((_, i) => i !== index))}><Trash2 size={17} aria-hidden /></button>
                  )}
                </div>
              </Row>
            ))}
          </ol>
          {names.length < 4 && (
            <div className="border-t border-gray-200 py-5">
              <button type="button" className={`${secondaryButton} inline-flex items-center gap-2`} onClick={() => setNames((current) => [...current, ""])}><Plus size={16} aria-hidden />Add a semester</button>
            </div>
          )}
        </Card>
      </form>
    </Page>
  );
}

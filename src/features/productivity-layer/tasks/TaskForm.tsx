"use client";
import { productivityErrorMessage } from "@/services/productivity-layer/shared/errors";
import { useRef, useState, type FormEvent } from "react";
import { saveTiming } from "@/features/productivity-layer/save-timing";
import { Dialog } from "@/features/productivity-layer/schedule/Forms";
import { localNow } from "@/services/productivity-layer/shared/schedule/domain";
import { inTimezone } from "@/services/productivity-layer/shared/schedule/time";
import { taskSnapshot, type Task, type TaskInput } from "@/services/productivity-layer/shared/tasks/domain";
import { Dropdown } from "@/components/dropdown";
export function TaskForm({ task, timezone, onSave, onClose }: { task?: Task; timezone: string; onSave: (input: TaskInput) => Promise<void>; onClose: () => void }) {
  const [input, setInput] = useState<TaskInput>(() => task ? { ...taskSnapshot(task), scheduledSlot: task.scheduledSlot ? inTimezone(task.scheduledSlot, timezone) : undefined } : { title: "", description: "", priority: "medium" });
  const [busy, setBusy] = useState(false), [error, setError] = useState("");
  const saving = useRef(false);
  async function submit(event: FormEvent) {
    event.preventDefault(); if (saving.current) return; saving.current = true; setBusy(true); setError("");
    const started = performance.now();
    try { await onSave(input); saveTiming(task ? "tasks.update" : "tasks.create", "submit-to-confirmed-ui", started); onClose(); } catch (error) { setError(productivityErrorMessage(error, "This task could not be saved. Review the fields and try again.")); } finally { saving.current = false; setBusy(false); }
  }
  return <Dialog title={task ? "Edit task" : "New task"} onClose={() => { if (!busy) onClose(); }}>
    <form onSubmit={submit}>
      <p className="muted">Dates and times use {timezone}. A deadline is optional.</p>
      <fieldset disabled={busy}>
        <label>Title<input required autoFocus maxLength={200} value={input.title} onChange={event => setInput({ ...input, title: event.target.value })} /></label>
        <label>Description (optional)<textarea rows={4} maxLength={10000} value={input.description || ""} onChange={event => setInput({ ...input, description: event.target.value })} /></label>
        <label>Priority<Dropdown value={input.priority} onChange={priority => setInput({ ...input, priority: priority as TaskInput["priority"] })} options={[{ value: "low", label: "Low" }, { value: "medium", label: "Medium" }, { value: "high", label: "High" }]} className="mt-1" /></label>
        <div className="form-row">
          <label>Intended completion date<input type="date" value={input.dueDate || ""} onChange={event => setInput({ ...input, dueDate: event.target.value || undefined, dueTime: event.target.value ? input.dueTime : undefined })} /></label>
          <label>Intended completion time (optional)<input type="time" disabled={!input.dueDate} value={input.dueTime || ""} onChange={event => setInput({ ...input, dueTime: event.target.value || undefined })} /></label>
        </div>
        {!input.dueDate && <p className="hint">No deadline. The task stays Active until you complete it or set a deadline.</p>}
        {input.dueDate && !input.dueTime && <p className="hint">Date only: overdue after this local calendar day ends.</p>}
        <label className="check"><input type="checkbox" checked={!!input.scheduledSlot} onChange={event => setInput({ ...input, scheduledSlot: event.target.checked ? { date: input.dueDate || localNow(timezone).date, start: "09:00", end: "10:00", timezone } : undefined })} />Allocate time on my schedule</label>
        {input.scheduledSlot && <>
          <p className="hint">This working interval appears automatically on your schedule. Your deadline above stays separate. Overlaps are shown on the grid.</p>
          <label>Scheduled date<input type="date" required value={input.scheduledSlot.date} onChange={event => setInput({ ...input, scheduledSlot: { ...input.scheduledSlot!, date: event.target.value } })} /></label>
          <div className="form-row">
            <label>Start time<input type="time" required value={input.scheduledSlot.start} onChange={event => setInput({ ...input, scheduledSlot: { ...input.scheduledSlot!, start: event.target.value } })} /></label>
            <label>End time<input type="time" required value={input.scheduledSlot.end} onChange={event => setInput({ ...input, scheduledSlot: { ...input.scheduledSlot!, end: event.target.value } })} /></label>
          </div>
          <p className="hint">Times use {timezone}. An earlier end time continues into the following day; equal times are invalid.</p>
        </>}
      </fieldset>
      {error && <p role="alert" className="error">{error}</p>}
      <footer className="dialog-footer"><button type="button" disabled={busy} onClick={onClose}>Cancel</button><button className="primary" disabled={busy}>{busy ? "Saving…" : error ? "Retry save" : "Save task"}</button></footer>
    </form>
  </Dialog>;
}

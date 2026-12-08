"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { Card, Field, ErrorNote, inputCls, btn } from "../ui";

export interface EventFormValues {
  name: string;
  description: string;
  date: string; // yyyy-mm-dd
  time: string;
  location: string;
  isFormOpen?: boolean;
}

export const emptyEvent: EventFormValues = { name: "", description: "", date: "", time: "", location: "", isFormOpen: true };

// date from db → yyyy-mm-dd for <input type="date">
export function toDateInput(d?: string | null) {
  if (!d) return "";
  const date = new Date(d);
  return isNaN(date.getTime()) ? "" : date.toISOString().slice(0, 10);
}

export default function EventForm({
  initial,
  submitLabel,
  cancelHref,
  onSubmit,
  showFormToggle,
}: {
  initial: EventFormValues;
  submitLabel: string;
  cancelHref: string;
  onSubmit: (v: EventFormValues) => Promise<string | null>; // returns error or null
  showFormToggle?: boolean;
}) {
  const [v, setV] = useState(initial);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const set = (k: keyof EventFormValues) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setV((p) => ({ ...p, [k]: e.target.value }));

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setSaving(true);
    const err = await onSubmit(v);
    if (err) {
      setError(err);
      setSaving(false);
    }
  };

  return (
    <form onSubmit={submit}>
      <Card className="p-6 space-y-5">
        <Field label="Event name" required>
          <input className={inputCls} value={v.name} onChange={set("name")} placeholder="Winter Hack Night" required maxLength={120} autoFocus />
        </Field>

        <Field label="Description" hint="Shown at the top of the RSVP form.">
          <textarea
            className={`${inputCls} h-auto py-2.5 resize-none`}
            rows={3}
            value={v.description}
            onChange={set("description")}
            placeholder="What are people building? What should they bring?"
            maxLength={1000}
          />
        </Field>

        <div className="grid sm:grid-cols-2 gap-5">
          <Field label="Date" required>
            <input type="date" className={inputCls} value={v.date} onChange={set("date")} required />
          </Field>
          <Field label="Time" required hint="e.g. 5:00 PM – 8:00 PM">
            <input className={inputCls} value={v.time} onChange={set("time")} placeholder="5:00 PM" required maxLength={60} />
          </Field>
        </div>

        <Field label="Location" required>
          <input className={inputCls} value={v.location} onChange={set("location")} placeholder="Computer lab, Everest School" required maxLength={160} />
        </Field>

        {showFormToggle && (
          <label className="flex items-start gap-3 p-3 rounded-lg border border-[#e7e5e4] cursor-pointer hover:bg-[#fafaf9]">
            <input
              type="checkbox"
              className="mt-0.5 w-4 h-4 accent-[#1c1917]"
              checked={!!v.isFormOpen}
              onChange={(e) => setV((p) => ({ ...p, isFormOpen: e.target.checked }))}
            />
            <span>
              <span className="block text-sm font-medium text-[#1c1917]">Open RSVPs right away</span>
              <span className="block text-xs text-[#78716c] mt-0.5">Untick to prepare the event first and open the form later.</span>
            </span>
          </label>
        )}

        <ErrorNote>{error}</ErrorNote>
      </Card>

      <div className="flex justify-end gap-2 mt-4">
        <Link href={cancelHref} className={btn.secondary}>Cancel</Link>
        <button type="submit" disabled={saving} className={btn.primary}>
          {saving ? "Saving…" : submitLabel}
        </button>
      </div>
    </form>
  );
}

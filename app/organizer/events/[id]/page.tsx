"use client";

import { useState, useEffect, useCallback, useMemo, useRef, use, Suspense, FormEvent, useSyncExternalStore } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { QRCodeCanvas } from "qrcode.react";
import CopyRsvpLink, { rsvpUrl } from "@/app/components/CopyRsvpLink";
import {
  Page, PageHeader, StatRow, Card, CardHeader, Th, Td, Badge, EventStatus, FormStatus, Progress, Empty, Loader,
  SearchInput, Modal, Toast, Field, ErrorNote, BarChart, HBars, inputCls, btn, fmtDate, pct, downloadCsv, slug,
} from "../../ui";

interface Attendee {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  class: string;
  section: string;
  isCheckedIn: boolean;
  isApproved: boolean;
  checkedInAt: string | null;
  createdAt: string;
}

interface Event {
  id: string;
  name: string;
  description?: string;
  date: string;
  time: string;
  location: string;
  isActive: boolean;
  isCompleted: boolean;
  isFormOpen: boolean;
  _count: { attendees: number };
  attendees: Attendee[];
}

type Filter = "all" | "in" | "out" | "revoked";

const timeOf = (d: string) => new Date(d).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });

function EventDetail({ id }: { id: string }) {
  const router = useRouter();
  const sp = useSearchParams();
  const [event, setEvent] = useState<Event | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [rowBusy, setRowBusy] = useState<string | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  // full URL needs window, so it is empty during SSR
  const link = useSyncExternalStore(() => () => {}, () => rsvpUrl(id), () => "");
  const [toast, setToast] = useState<{ msg: string; tone?: "red" } | null>(null);
  const [modal, setModal] = useState<null | "qr" | "walkin" | "delete" | "complete">(null);
  const [menuOpen, setMenuOpen] = useState(false);

  const flash = useCallback((msg: string, tone?: "red") => {
    setToast({ msg, tone });
    setTimeout(() => setToast(null), 2400);
  }, []);

  const load = useCallback(async () => {
    try {
      const res = await fetch(`/api/organizer/events/${id}`, { cache: "no-store" });
      if (res.status === 401) return router.push("/organizer/login");
      const data = await res.json();
      setEvent(res.ok ? data.event : null);
    } catch (err) {
      console.error("Load event error:", err);
    } finally {
      setIsLoading(false);
    }
  }, [id, router]);

  useEffect(() => {
    load();
  }, [load]);

  // success messages after create/edit
  useEffect(() => {
    if (sp.get("created")) flash("Event created — copy the RSVP link to share it");
    if (sp.get("saved")) flash("Changes saved");
    if (sp.get("created") || sp.get("saved")) router.replace(`/organizer/events/${id}`);
  }, [sp, id, router, flash]);

  // live events refresh every 15s so check-ins from the scanner show up
  const live = !!event?.isActive && !event?.isCompleted;
  useEffect(() => {
    if (!live) return;
    const t = setInterval(() => document.visibilityState === "visible" && load(), 15000);
    return () => clearInterval(t);
  }, [live, load]);

  const api = async (url: string, method: string, body?: object) => {
    const res = await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: body && JSON.stringify(body) });
    if (!res.ok) {
      flash((await res.json().catch(() => ({}))).error || "Something went wrong", "red");
      return false;
    }
    return true;
  };

  const eventAction = async (url: string, body: object, msg: string) => {
    setBusy(true);
    if (await api(url, "PATCH", body)) {
      await load();
      flash(msg);
    }
    setBusy(false);
  };

  const rowAction = async (a: Attendee, body: object, msg: string) => {
    setRowBusy(a.id);
    if (await api(`/api/attendee/${a.id}`, "PATCH", body)) {
      await load();
      flash(msg);
    }
    setRowBusy(null);
  };

  const remove = async (a: Attendee) => {
    setRowBusy(a.id);
    if (await api(`/api/attendee/${a.id}`, "DELETE")) {
      setDeleteId(null);
      await load();
      flash(`Removed ${a.firstName}`);
    }
    setRowBusy(null);
  };

  const counts = useMemo(() => {
    const list = event?.attendees ?? [];
    return {
      all: list.length,
      in: list.filter((a) => a.isCheckedIn).length,
      out: list.filter((a) => !a.isCheckedIn && a.isApproved).length,
      revoked: list.filter((a) => !a.isApproved).length,
    };
  }, [event]);

  const rows = useMemo(() => {
    const s = q.trim().toLowerCase();
    return (event?.attendees ?? []).filter((a) => {
      if (filter === "in" && !a.isCheckedIn) return false;
      if (filter === "out" && (a.isCheckedIn || !a.isApproved)) return false;
      if (filter === "revoked" && a.isApproved) return false;
      if (!s) return true;
      return `${a.firstName} ${a.lastName}`.toLowerCase().includes(s) || a.email.toLowerCase().includes(s) || a.phone.includes(s);
    });
  }, [event, q, filter]);

  const charts = useMemo(() => {
    const list = event?.attendees ?? [];
    const byDay = new Map<string, { value: number; sub: number; t: number }>();
    for (const a of list) {
      const d = new Date(a.createdAt);
      const key = d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
      const cur = byDay.get(key) ?? { value: 0, sub: 0, t: new Date(d.toDateString()).getTime() };
      cur.value++;
      if (a.isCheckedIn) cur.sub++;
      byDay.set(key, cur);
    }
    const days = [...byDay.entries()].sort((x, y) => x[1].t - y[1].t).map(([label, v]) => ({ label, value: v.value, sub: v.sub }));
    const byClass = new Map<string, number>();
    for (const a of list) byClass.set(a.class || "—", (byClass.get(a.class || "—") ?? 0) + 1);
    const classes = [...byClass.entries()]
      .sort((x, y) => x[0].localeCompare(y[0], undefined, { numeric: true }))
      .map(([c, value]) => ({ label: `Class ${c}`, value }));
    return { days, classes };
  }, [event]);

  const exportCsv = () => {
    if (!event) return;
    downloadCsv(`${slug(event.name)}-attendees.csv`, [
      ["First name", "Last name", "Email", "Phone", "Class", "Section", "Registered", "Checked in", "Checked in at", "Approved"],
      ...event.attendees.map((a) => [
        a.firstName, a.lastName, a.email, a.phone, a.class, a.section,
        new Date(a.createdAt).toLocaleString(), a.isCheckedIn ? "Yes" : "No",
        a.checkedInAt ? new Date(a.checkedInAt).toLocaleString() : "", a.isApproved ? "Yes" : "No",
      ]),
    ]);
    flash(`Exported ${event.attendees.length} attendees`);
  };

  const duplicate = () => {
    if (!event) return;
    const p = new URLSearchParams({ name: `${event.name} (copy)`, description: event.description ?? "", time: event.time, location: event.location });
    router.push(`/organizer/events/new?${p}`);
  };

  if (isLoading) return <Loader label="Loading event…" />;

  if (!event) {
    return (
      <Page>
        <Card>
          <Empty title="Event not found" text="It may have been deleted." action={<Link href="/organizer/events" className={btn.secondary}>Back to events</Link>} />
        </Card>
      </Page>
    );
  }

  const total = event._count.attendees;
  const checkedIn = counts.in;

  return (
    <Page>
      <PageHeader
        back={{ href: "/organizer/events", label: "Events" }}
        title={event.name}
        badges={<><EventStatus e={event} /><FormStatus e={event} /></>}
        subtitle={event.description}
        actions={
          <>
            {event.isCompleted ? (
              <button disabled={busy} onClick={() => eventAction(`/api/organizer/events/${event.id}/complete`, { isCompleted: false }, "Event reopened")} className={btn.secondary}>
                Reopen event
              </button>
            ) : (
              <>
                <Link href={`/organizer/events/${event.id}/edit`} className={btn.secondary}>Edit</Link>
                <button
                  disabled={busy}
                  onClick={() => eventAction(`/api/organizer/events/${event.id}`, { isActive: !event.isActive }, event.isActive ? "No longer live" : "Event is now live")}
                  className={btn.secondary}
                >
                  {event.isActive ? "Set inactive" : "Make live"}
                </button>
                <button onClick={() => setModal("complete")} className={btn.primary}>Mark complete</button>
              </>
            )}
            <div className="relative">
              <button onClick={() => setMenuOpen((o) => !o)} className={`${btn.secondary} w-9 px-0`} aria-label="More actions">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><circle cx="5" cy="12" r="1.8" /><circle cx="12" cy="12" r="1.8" /><circle cx="19" cy="12" r="1.8" /></svg>
              </button>
              {menuOpen && (
                <>
                  <div className="fixed inset-0 z-10" onClick={() => setMenuOpen(false)} />
                  <div className="absolute right-0 top-11 z-20 w-52 bg-white rounded-xl border border-[#e7e5e4] shadow-xl shadow-black/5 p-1 animate-[popIn_.12s_ease-out]">
                    {[
                      { label: "Export attendees (CSV)", fn: exportCsv },
                      { label: "Duplicate event", fn: duplicate },
                      { label: "Show RSVP QR code", fn: () => setModal("qr") },
                    ].map((m) => (
                      <button key={m.label} onClick={() => { setMenuOpen(false); m.fn(); }} className="w-full text-left px-3 h-9 rounded-lg text-sm text-[#1c1917] hover:bg-[#f5f5f4]">
                        {m.label}
                      </button>
                    ))}
                    <div className="h-px bg-[#f0efed] my-1" />
                    <button onClick={() => { setMenuOpen(false); setModal("delete"); }} className="w-full text-left px-3 h-9 rounded-lg text-sm text-red-600 hover:bg-red-50">
                      Delete event…
                    </button>
                  </div>
                </>
              )}
            </div>
          </>
        }
      />

      {/* details + share */}
      <Card className="mb-6 grid lg:grid-cols-2 divide-y lg:divide-y-0 lg:divide-x divide-[#f0efed]">
        <dl className="p-5 grid grid-cols-3 gap-4 text-sm">
          <div>
            <dt className="text-xs text-[#78716c]">Date</dt>
            <dd className="font-semibold text-[#1c1917] mt-1">{fmtDate(event.date, { weekday: "short", month: "short", day: "numeric", year: "numeric" })}</dd>
          </div>
          <div>
            <dt className="text-xs text-[#78716c]">Time</dt>
            <dd className="font-semibold text-[#1c1917] mt-1">{event.time}</dd>
          </div>
          <div>
            <dt className="text-xs text-[#78716c]">Location</dt>
            <dd className="font-semibold text-[#1c1917] mt-1">{event.location}</dd>
          </div>
        </dl>
        <div className="p-5">
          <div className="flex items-center justify-between mb-2">
            <p className="text-xs text-[#78716c]">Share the RSVP form</p>
            {!event.isCompleted && (
              <label className="inline-flex items-center gap-2 cursor-pointer select-none">
                <span className="text-xs font-medium text-[#57534e]">Accepting RSVPs</span>
                <button
                  role="switch"
                  aria-checked={event.isFormOpen}
                  disabled={busy}
                  onClick={() => eventAction(`/api/organizer/events/${event.id}/form`, { isFormOpen: !event.isFormOpen }, event.isFormOpen ? "RSVP form closed" : "RSVP form opened")}
                  className={`relative w-9 h-5 rounded-full transition-colors disabled:opacity-50 ${event.isFormOpen ? "bg-green-500" : "bg-[#d6d3d1]"}`}
                >
                  <span className={`absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-white shadow transition-transform ${event.isFormOpen ? "translate-x-4" : ""}`} />
                </button>
              </label>
            )}
          </div>
          <div className="flex gap-2">
            <input readOnly value={link} onFocus={(e) => e.target.select()} className="flex-1 min-w-0 h-9 px-3 rounded-lg bg-[#fafaf9] border border-[#e7e5e4] text-sm text-[#57534e] font-mono" />
            <CopyRsvpLink eventId={event.id} />
            <button onClick={() => setModal("qr")} className={btn.secondary} title="QR code">QR</button>
            <a href={link} target="_blank" rel="noreferrer" className={`${btn.secondary} w-9 px-0`} title="Open form in a new tab">↗</a>
          </div>
          {!event.isFormOpen && (
            <p className="text-xs text-amber-700 mt-2">
              {event.isCompleted ? "Event is completed — the form is closed." : "Form is closed — people who open this link can't RSVP."}
            </p>
          )}
        </div>
      </Card>

      <StatRow
        items={[
          { label: "RSVPs", value: total, hint: counts.revoked ? `${counts.revoked} revoked` : undefined },
          { label: "Checked in", value: checkedIn, hint: live ? <span className="inline-flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />updating live</span> : undefined },
          { label: "Not arrived", value: counts.out },
          { label: "Show-up rate", value: `${pct(checkedIn, total)}%`, hint: <Progress value={checkedIn} total={total} showLabel={false} /> },
        ]}
      />

      {total > 0 && (
        <div className="grid lg:grid-cols-[1.6fr_1fr] gap-6 mb-6">
          <Card>
            <CardHeader
              title="RSVPs per day"
              action={
                <span className="flex items-center gap-3 text-xs text-[#78716c]">
                  <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-sm bg-[#e7e5e4]" />RSVP’d</span>
                  <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-sm bg-[#ec3750]" />Came</span>
                </span>
              }
            />
            <div className="px-5 pt-9 pb-4"><BarChart data={charts.days} /></div>
          </Card>
          <Card>
            <CardHeader title="By class" />
            <div className="p-5 max-h-[220px] overflow-auto"><HBars data={charts.classes} /></div>
          </Card>
        </div>
      )}

      <Card className="overflow-hidden">
        <div className="flex items-center justify-between gap-3 px-5 py-3 border-b border-[#f0efed] flex-wrap">
          <div className="flex items-center gap-1">
            {([["all", "All"], ["in", "Checked in"], ["out", "Not arrived"], ["revoked", "Revoked"]] as [Filter, string][]).map(([f, label]) =>
              f === "revoked" && counts.revoked === 0 ? null : (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  className={`h-8 px-3 rounded-lg text-sm transition-colors ${filter === f ? "bg-[#f5f5f4] font-semibold text-[#1c1917]" : "text-[#78716c] hover:text-[#1c1917]"}`}
                >
                  {label} <span className="text-[#a8a29e] tabular-nums">{counts[f]}</span>
                </button>
              )
            )}
          </div>
          <div className="flex items-center gap-2">
            <SearchInput value={q} onChange={setQ} placeholder="Search name, email, phone" />
            <button onClick={exportCsv} disabled={total === 0} className={btn.secondary}>Export</button>
            <button onClick={() => setModal("walkin")} className={btn.primary}>+ Add walk-in</button>
          </div>
        </div>

        {rows.length === 0 ? (
          <Empty
            title={total === 0 ? "No RSVPs yet" : "No one matches"}
            text={total === 0 ? "Share the RSVP link or QR code above to start collecting sign-ups." : "Try a different filter or search."}
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr>
                  <Th>Name</Th>
                  <Th>Contact</Th>
                  <Th>Class</Th>
                  <Th>Registered</Th>
                  <Th>Status</Th>
                  <Th className="text-right" />
                </tr>
              </thead>
              <tbody>
                {rows.map((a) => (
                  <tr key={a.id} className={`hover:bg-[#fafaf9] ${!a.isApproved ? "opacity-60" : ""}`}>
                    <Td className="font-semibold whitespace-nowrap">{a.firstName} {a.lastName}</Td>
                    <Td>
                      <a href={`mailto:${a.email}`} className="hover:underline">{a.email}</a>
                      {a.phone && <p className="text-xs text-[#78716c] tabular-nums">{a.phone}</p>}
                    </Td>
                    <Td className="whitespace-nowrap text-[#57534e]">{a.class}{a.section ? ` · ${a.section}` : ""}</Td>
                    <Td className="whitespace-nowrap text-[#57534e]">{fmtDate(a.createdAt, { month: "short", day: "numeric" })}</Td>
                    <Td>
                      {!a.isApproved ? (
                        <Badge tone="red">Revoked</Badge>
                      ) : a.isCheckedIn ? (
                        <Badge tone="green">In{a.checkedInAt ? ` · ${timeOf(a.checkedInAt)}` : ""}</Badge>
                      ) : (
                        <Badge tone="gray" dot={false}>Not arrived</Badge>
                      )}
                    </Td>
                    <Td className="text-right whitespace-nowrap">
                      {deleteId === a.id ? (
                        <span className="inline-flex items-center gap-1">
                          <span className="text-xs text-[#78716c] mr-1">Remove for good?</span>
                          <button disabled={rowBusy === a.id} onClick={() => remove(a)} className={btn.danger}>Remove</button>
                          <button onClick={() => setDeleteId(null)} className={btn.ghost}>Cancel</button>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-0.5">
                          {a.isApproved && (
                            a.isCheckedIn ? (
                              <button disabled={rowBusy === a.id} onClick={() => rowAction(a, { isCheckedIn: false }, `Undid check-in for ${a.firstName}`)} className={btn.ghost}>
                                Undo
                              </button>
                            ) : (
                              <button
                                disabled={rowBusy === a.id}
                                onClick={() => rowAction(a, { isCheckedIn: true }, `${a.firstName} checked in`)}
                                className="inline-flex items-center h-8 px-2.5 rounded-md text-sm font-semibold text-green-700 hover:bg-green-50 disabled:opacity-50"
                              >
                                Check in
                              </button>
                            )
                          )}
                          <button
                            disabled={rowBusy === a.id}
                            onClick={() => rowAction(a, { isApproved: !a.isApproved }, a.isApproved ? `Revoked ${a.firstName}'s RSVP` : `Restored ${a.firstName}`)}
                            className={btn.ghost}
                          >
                            {a.isApproved ? "Revoke" : "Restore"}
                          </button>
                          <button onClick={() => setDeleteId(a.id)} className={`${btn.ghost} w-8 px-0 hover:text-red-600`} title="Remove">
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6" /><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" /><path d="M10 11v6M14 11v6" /></svg>
                          </button>
                        </span>
                      )}
                    </Td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <QrModal open={modal === "qr"} onClose={() => setModal(null)} link={link} name={event.name} />
      <WalkInModal
        open={modal === "walkin"}
        onClose={() => setModal(null)}
        eventId={event.id}
        onAdded={async (n) => { setModal(null); await load(); flash(`${n} added`); }}
      />
      <Modal open={modal === "complete"} onClose={() => setModal(null)} title="Mark event complete?">
        <p className="text-sm text-[#57534e]">
          This closes the RSVP form and takes the event off live. {counts.in} of {total} people checked in. You can reopen it later.
        </p>
        <div className="flex justify-end gap-2 mt-5">
          <button onClick={() => setModal(null)} className={btn.secondary}>Cancel</button>
          <button
            disabled={busy}
            onClick={async () => { setModal(null); await eventAction(`/api/organizer/events/${event.id}/complete`, { isCompleted: true }, "Event marked complete"); }}
            className={btn.primary}
          >
            Mark complete
          </button>
        </div>
      </Modal>
      <DeleteModal open={modal === "delete"} onClose={() => setModal(null)} event={event} onDeleted={() => router.push("/organizer/events?deleted=1")} />
      <Toast msg={toast?.msg ?? null} tone={toast?.tone} />
    </Page>
  );
}

function QrModal({ open, onClose, link, name }: { open: boolean; onClose: () => void; link: string; name: string }) {
  const wrap = useRef<HTMLDivElement>(null);
  const download = () => {
    const canvas = wrap.current?.querySelector("canvas");
    if (!canvas) return;
    const a = document.createElement("a");
    a.href = canvas.toDataURL("image/png");
    a.download = `${slug(name)}-rsvp-qr.png`;
    a.click();
  };
  return (
    <Modal open={open} onClose={onClose} title="RSVP QR code" width="max-w-sm">
      <div ref={wrap} className="flex flex-col items-center">
        <div className="p-4 rounded-xl border border-[#e7e5e4] bg-white">
          <QRCodeCanvas value={link || " "} size={220} marginSize={1} level="M" />
        </div>
        <p className="text-sm font-semibold text-[#1c1917] mt-4 text-center">{name}</p>
        <p className="text-xs text-[#78716c] mt-1 text-center">Put this on posters or slides — scanning it opens the RSVP form.</p>
        <button onClick={download} className={`${btn.primary} w-full mt-5`}>Download PNG</button>
      </div>
    </Modal>
  );
}

function WalkInModal({ open, onClose, eventId, onAdded }: { open: boolean; onClose: () => void; eventId: string; onAdded: (name: string) => void }) {
  const blank = { firstName: "", lastName: "", email: "", phone: "", class: "", section: "", checkIn: true };
  const [v, setV] = useState(blank);
  const [err, setErr] = useState("");
  const [saving, setSaving] = useState(false);
  const set = (k: keyof typeof blank) => (e: React.ChangeEvent<HTMLInputElement>) => setV((p) => ({ ...p, [k]: e.target.value }));

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setErr("");
    setSaving(true);
    const res = await fetch(`/api/organizer/events/${eventId}/attendees`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(v),
    }).catch(() => null);
    setSaving(false);
    if (!res) return setErr("Network error — try again.");
    if (!res.ok) return setErr((await res.json().catch(() => ({}))).error || "Couldn't add them");
    const name = v.firstName;
    setV(blank);
    onAdded(name);
  };

  return (
    <Modal open={open} onClose={onClose} title="Add a walk-in" width="max-w-lg">
      <form onSubmit={submit} className="space-y-4">
        <p className="text-sm text-[#78716c] -mt-1">For someone who showed up without RSVPing. Works even if the form is closed.</p>
        <div className="grid grid-cols-2 gap-3">
          <Field label="First name" required><input className={inputCls} value={v.firstName} onChange={set("firstName")} required autoFocus /></Field>
          <Field label="Last name" required><input className={inputCls} value={v.lastName} onChange={set("lastName")} required /></Field>
        </div>
        <Field label="Email" required><input type="email" className={inputCls} value={v.email} onChange={set("email")} required /></Field>
        <div className="grid grid-cols-[1.4fr_1fr_1fr] gap-3">
          <Field label="Phone"><input type="tel" className={inputCls} value={v.phone} onChange={set("phone")} /></Field>
          <Field label="Class" required><input className={inputCls} value={v.class} onChange={set("class")} required /></Field>
          <Field label="Section"><input className={inputCls} value={v.section} onChange={set("section")} /></Field>
        </div>
        <label className="flex items-center gap-2.5 text-sm text-[#1c1917] cursor-pointer">
          <input type="checkbox" className="w-4 h-4 accent-[#1c1917]" checked={v.checkIn} onChange={(e) => setV((p) => ({ ...p, checkIn: e.target.checked }))} />
          Check them in now
        </label>
        <ErrorNote>{err}</ErrorNote>
        <div className="flex justify-end gap-2 pt-1">
          <button type="button" onClick={onClose} className={btn.secondary}>Cancel</button>
          <button type="submit" disabled={saving} className={btn.primary}>{saving ? "Adding…" : "Add attendee"}</button>
        </div>
      </form>
    </Modal>
  );
}

function DeleteModal({ open, onClose, event, onDeleted }: { open: boolean; onClose: () => void; event: Event; onDeleted: () => void }) {
  const [typed, setTyped] = useState("");
  const [err, setErr] = useState("");
  const [deleting, setDeleting] = useState(false);
  const del = async () => {
    setDeleting(true);
    const res = await fetch(`/api/organizer/events/${event.id}`, { method: "DELETE" }).catch(() => null);
    if (res?.ok) return onDeleted();
    setDeleting(false);
    setErr("Couldn't delete the event.");
  };
  return (
    <Modal open={open} onClose={onClose} title="Delete event">
      <p className="text-sm text-[#57534e]">
        This permanently deletes <b className="text-[#1c1917]">{event.name}</b> and all <b className="text-[#1c1917]">{event._count.attendees}</b> RSVPs, including
        their tickets. This can&apos;t be undone.
      </p>
      {event._count.attendees > 0 && <p className="text-sm text-[#57534e] mt-2">Tip: export the attendee list first from the ⋯ menu.</p>}
      <Field label={`Type "${event.name}" to confirm`}>
        <input className={`${inputCls} mt-1`} value={typed} onChange={(e) => setTyped(e.target.value)} />
      </Field>
      <div className="mt-3"><ErrorNote>{err}</ErrorNote></div>
      <div className="flex justify-end gap-2 mt-5">
        <button onClick={onClose} className={btn.secondary}>Cancel</button>
        <button
          disabled={typed.trim() !== event.name.trim() || deleting}
          onClick={del}
          className="inline-flex items-center justify-center h-9 px-3.5 rounded-lg bg-red-600 text-white text-sm font-semibold hover:bg-red-700 disabled:opacity-40 transition-colors"
        >
          {deleting ? "Deleting…" : "Delete event"}
        </button>
      </div>
    </Modal>
  );
}

export default function EventDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  return (
    <Suspense fallback={<Loader label="Loading event…" />}>
      <EventDetail id={id} />
    </Suspense>
  );
}

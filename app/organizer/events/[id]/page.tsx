"use client";

import { useState, useEffect, useCallback, use } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import CopyRsvpLink, { rsvpUrl } from "@/app/components/CopyRsvpLink";
import { Page, PageHeader, StatRow, Card, CardHeader, Th, Td, Badge, EventStatus, FormStatus, Progress, Empty, Loader, SearchInput, btn, fmtDate, pct } from "../../ui";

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

export default function EventDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const [event, setEvent] = useState<Event | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [rowBusy, setRowBusy] = useState<string | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [confirmComplete, setConfirmComplete] = useState(false);
  const [q, setQ] = useState("");
  const [link, setLink] = useState("");

  const load = useCallback(async () => {
    try {
      const res = await fetch(`/api/organizer/events/${id}`);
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
    setLink(rsvpUrl(id));
  }, [load, id]);

  const patch = async (url: string, body: object) => {
    setBusy(true);
    try {
      const res = await fetch(url, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      if (res.ok) await load();
      else alert((await res.json().catch(() => ({}))).error || "Something went wrong");
    } finally {
      setBusy(false);
    }
  };

  const toggleApproved = async (a: Attendee) => {
    setRowBusy(a.id);
    const res = await fetch(`/api/attendee/${a.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isApproved: !a.isApproved }),
    });
    if (res.ok) await load();
    else alert((await res.json().catch(() => ({}))).error || "Failed to update attendee");
    setRowBusy(null);
  };

  const remove = async (a: Attendee) => {
    setRowBusy(a.id);
    const res = await fetch(`/api/attendee/${a.id}`, { method: "DELETE" });
    if (res.ok) {
      setDeleteId(null);
      await load();
    } else alert((await res.json().catch(() => ({}))).error || "Failed to delete attendee");
    setRowBusy(null);
  };

  if (isLoading) return <Loader label="Loading event…" />;

  if (!event) {
    return (
      <Page>
        <Card>
          <Empty
            title="Event not found"
            text="It may have been deleted."
            action={<Link href="/organizer/events" className={btn.secondary}>Back to events</Link>}
          />
        </Card>
      </Page>
    );
  }

  const total = event._count.attendees;
  const checkedIn = event.attendees.filter((a) => a.isCheckedIn).length;
  const rows = event.attendees.filter((a) => {
    if (!q.trim()) return true;
    const s = q.toLowerCase();
    return `${a.firstName} ${a.lastName}`.toLowerCase().includes(s) || a.email.toLowerCase().includes(s);
  });

  return (
    <Page>
      <PageHeader
        back={{ href: "/organizer/events", label: "Events" }}
        title={event.name}
        badges={<><EventStatus e={event} /><FormStatus e={event} /></>}
        subtitle={event.description}
        actions={
          event.isCompleted ? (
            <button disabled={busy} onClick={() => patch(`/api/organizer/events/${event.id}/complete`, { isCompleted: false })} className={btn.secondary}>
              Reopen event
            </button>
          ) : (
            <>
              <Link href={`/organizer/events/${event.id}/edit`} className={btn.secondary}>Edit</Link>
              <button disabled={busy} onClick={() => patch(`/api/organizer/events/${event.id}`, { isActive: !event.isActive })} className={btn.secondary}>
                {event.isActive ? "Set inactive" : "Set live"}
              </button>
              {confirmComplete ? (
                <>
                  <button disabled={busy} onClick={() => { setConfirmComplete(false); patch(`/api/organizer/events/${event.id}/complete`, { isCompleted: true }); }} className={btn.primary}>
                    Yes, complete
                  </button>
                  <button onClick={() => setConfirmComplete(false)} className={btn.ghost}>Cancel</button>
                </>
              ) : (
                <button onClick={() => setConfirmComplete(true)} className={btn.primary}>Mark complete</button>
              )}
            </>
          )
        }
      />

      {/* details + RSVP link */}
      <Card className="mb-6 grid md:grid-cols-[1fr_1.4fr] divide-y md:divide-y-0 md:divide-x divide-[#f0efed]">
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
            <p className="text-xs text-[#78716c]">RSVP form link</p>
            {!event.isCompleted && (
              <button
                disabled={busy}
                onClick={() => patch(`/api/organizer/events/${event.id}/form`, { isFormOpen: !event.isFormOpen })}
                className="text-xs font-semibold text-[#57534e] hover:text-[#1c1917] disabled:opacity-50"
              >
                {event.isFormOpen ? "Close form" : "Open form"}
              </button>
            )}
          </div>
          <div className="flex gap-2">
            <input
              readOnly
              value={link}
              onFocus={(e) => e.target.select()}
              className="flex-1 min-w-0 h-9 px-3 rounded-lg bg-[#fafaf9] border border-[#e7e5e4] text-sm text-[#57534e] font-mono"
            />
            <CopyRsvpLink eventId={event.id} />
            <a href={link} target="_blank" rel="noreferrer" className={btn.secondary} title="Open form">↗</a>
          </div>
          {!event.isFormOpen && !event.isCompleted && (
            <p className="text-xs text-amber-700 mt-2">The form is closed — people who open this link can’t RSVP.</p>
          )}
        </div>
      </Card>

      <StatRow
        items={[
          { label: "RSVPs", value: total },
          { label: "Checked in", value: checkedIn },
          { label: "Not arrived", value: total - checkedIn },
          { label: "Show-up rate", value: `${pct(checkedIn, total)}%`, hint: <Progress value={checkedIn} total={total} showLabel={false} /> },
        ]}
      />

      <Card className="overflow-hidden">
        <CardHeader
          title={`Attendees · ${total}`}
          action={
            <div className="flex items-center gap-2">
              <SearchInput value={q} onChange={setQ} placeholder="Search name or email" />
              <Link href={`/organizer/events/${event.id}/attendees`} className={btn.ghost}>Full list →</Link>
            </div>
          }
        />
        {rows.length === 0 ? (
          <Empty
            title={total === 0 ? "No RSVPs yet" : "No matches"}
            text={total === 0 ? "Share the RSVP link above to start collecting sign-ups." : undefined}
          />
        ) : (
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
                <tr key={a.id} className="hover:bg-[#fafaf9]">
                  <Td className="font-semibold whitespace-nowrap">{a.firstName} {a.lastName}</Td>
                  <Td>
                    <p>{a.email}</p>
                    <p className="text-xs text-[#78716c] tabular-nums">{a.phone}</p>
                  </Td>
                  <Td className="whitespace-nowrap text-[#57534e]">{a.class}{a.section ? ` · ${a.section}` : ""}</Td>
                  <Td className="whitespace-nowrap text-[#57534e]">{fmtDate(a.createdAt, { month: "short", day: "numeric" })}</Td>
                  <Td>
                    <div className="flex flex-col items-start gap-1">
                      {a.isCheckedIn ? (
                        <Badge tone="green">
                          Checked in{a.checkedInAt ? ` · ${new Date(a.checkedInAt).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })}` : ""}
                        </Badge>
                      ) : (
                        <Badge tone="gray" dot={false}>Not arrived</Badge>
                      )}
                      {!a.isApproved && <Badge tone="red">Not approved</Badge>}
                    </div>
                  </Td>
                  <Td className="text-right whitespace-nowrap">
                    {deleteId === a.id ? (
                      <>
                        <button disabled={rowBusy === a.id} onClick={() => remove(a)} className={btn.danger}>Delete</button>
                        <button onClick={() => setDeleteId(null)} className={btn.ghost}>Cancel</button>
                      </>
                    ) : (
                      <>
                        <button disabled={rowBusy === a.id} onClick={() => toggleApproved(a)} className={btn.ghost}>
                          {a.isApproved ? "Revoke" : "Approve"}
                        </button>
                        <button onClick={() => setDeleteId(a.id)} className={btn.danger}>Remove</button>
                      </>
                    )}
                  </Td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Card>
    </Page>
  );
}

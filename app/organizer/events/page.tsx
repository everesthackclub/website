"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense } from "react";
import Link from "next/link";
import CopyRsvpLink from "@/app/components/CopyRsvpLink";
import { Page, PageHeader, Card, Th, Td, EventStatus, FormStatus, Progress, Empty, Loader, SearchInput, Toast, btn, fmtDate } from "../ui";

interface EventItem {
  id: string;
  name: string;
  date: string;
  time: string;
  location: string;
  isActive: boolean;
  isCompleted: boolean;
  isFormOpen: boolean;
  _count: { attendees: number };
  attendees?: { isCheckedIn: boolean }[];
}

type Filter = "all" | "upcoming" | "completed";

function EventsList() {
  const router = useRouter();
  const sp = useSearchParams();
  const [q, setQ] = useState("");
  const [toast, setToast] = useState<string | null>(null);
  const [events, setEvents] = useState<EventItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [filter, setFilter] = useState<Filter>("all");

  const loadEvents = useCallback(async () => {
    try {
      const res = await fetch("/api/organizer/events");
      if (res.status === 401) return router.push("/organizer/login");
      if (res.ok) setEvents((await res.json()).events || []);
    } catch (err) {
      console.error("Load events error:", err);
    } finally {
      setIsLoading(false);
    }
  }, [router]);

  useEffect(() => {
    loadEvents();
  }, [loadEvents]);

  useEffect(() => {
    if (!sp.get("deleted")) return;
    setToast("Event deleted");
    router.replace("/organizer/events");
    const t = setTimeout(() => setToast(null), 2400);
    return () => clearTimeout(t);
  }, [sp, router]);

  const patch = async (e: EventItem, url: string, body: object) => {
    setBusyId(e.id);
    try {
      const res = await fetch(url, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      if (res.ok) await loadEvents();
      else alert((await res.json().catch(() => ({}))).error || "Something went wrong");
    } finally {
      setBusyId(null);
    }
  };

  const shown = useMemo(
    () =>
      events.filter(
        (e) =>
          (filter === "all" ? true : filter === "completed" ? e.isCompleted : !e.isCompleted) &&
          (!q.trim() || `${e.name} ${e.location}`.toLowerCase().includes(q.trim().toLowerCase()))
      ),
    [events, filter, q]
  );

  if (isLoading) return <Loader />;

  const counts = { all: events.length, upcoming: events.filter((e) => !e.isCompleted).length, completed: events.filter((e) => e.isCompleted).length };

  return (
    <Page>
      <PageHeader
        title="Events"
        subtitle="Create events, share RSVP links and track check-ins."
        actions={<Link href="/organizer/events/new" className={btn.brand}>+ New event</Link>}
      />

      <div className="flex items-center justify-between gap-3 mb-4 flex-wrap">
      <div className="flex items-center gap-1">
        {(["all", "upcoming", "completed"] as Filter[]).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`h-8 px-3 rounded-lg text-sm capitalize transition-colors ${
              filter === f ? "bg-white border border-[#e7e5e4] font-semibold text-[#1c1917] shadow-sm" : "text-[#78716c] hover:text-[#1c1917]"
            }`}
          >
            {f} <span className="text-[#a8a29e] tabular-nums ml-0.5">{counts[f]}</span>
          </button>
        ))}
      </div>
      <SearchInput value={q} onChange={setQ} placeholder="Search events" />
      </div>

      <Card className="overflow-hidden">
        {shown.length === 0 ? (
          <Empty
            title={events.length === 0 ? "No events yet" : "Nothing here"}
            text={events.length === 0 ? "Create an event to get an RSVP link you can share." : undefined}
            action={events.length === 0 ? <Link href="/organizer/events/new" className={btn.brand}>+ New event</Link> : undefined}
          />
        ) : (
          <table className="w-full">
            <thead>
              <tr>
                <Th>Event</Th>
                <Th>Date</Th>
                <Th>Status</Th>
                <Th className="text-right">RSVPs</Th>
                <Th>Check-in</Th>
                <Th className="text-right">Actions</Th>
              </tr>
            </thead>
            <tbody>
              {shown.map((e) => {
                const checkedIn = e.attendees?.filter((a) => a.isCheckedIn).length || 0;
                const busy = busyId === e.id;
                return (
                  <tr key={e.id} className="hover:bg-[#fafaf9] group">
                    <Td>
                      <Link href={`/organizer/events/${e.id}`} className="font-semibold hover:underline underline-offset-2">
                        {e.name}
                      </Link>
                      <p className="text-xs text-[#78716c] mt-0.5 truncate max-w-[240px]">{e.location}</p>
                    </Td>
                    <Td className="whitespace-nowrap">
                      {fmtDate(e.date)}
                      <p className="text-xs text-[#78716c] mt-0.5">{e.time}</p>
                    </Td>
                    <Td>
                      <div className="flex flex-col items-start gap-1">
                        <EventStatus e={e} />
                        <FormStatus e={e} />
                      </div>
                    </Td>
                    <Td className="text-right tabular-nums font-medium">{e._count.attendees}</Td>
                    <Td className="w-40">
                      <Progress value={checkedIn} total={e._count.attendees} />
                      <p className="text-xs text-[#a8a29e] mt-1 tabular-nums">{checkedIn} of {e._count.attendees}</p>
                    </Td>
                    <Td className="text-right">
                      <div className="inline-flex items-center gap-0.5">
                        {!e.isCompleted && (
                          <>
                            <CopyRsvpLink eventId={e.id} variant="icon" />
                            <button
                              disabled={busy}
                              onClick={() => patch(e, `/api/organizer/events/${e.id}/form`, { isFormOpen: !e.isFormOpen })}
                              className={btn.ghost}
                            >
                              {e.isFormOpen ? "Close RSVP" : "Open RSVP"}
                            </button>
                          </>
                        )}
                        <Link href={`/organizer/events/${e.id}`} className={btn.ghost}>
                          Manage
                        </Link>
                      </div>
                    </Td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </Card>
      <Toast msg={toast} />
    </Page>
  );
}

export default function EventsPage() {
  return (
    <Suspense fallback={<Loader />}>
      <EventsList />
    </Suspense>
  );
}

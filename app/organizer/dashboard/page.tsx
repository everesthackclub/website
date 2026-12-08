"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import CopyRsvpLink from "@/app/components/CopyRsvpLink";
import { Page, PageHeader, StatRow, Card, CardHeader, Th, Td, EventStatus, FormStatus, Progress, Empty, Loader, BarChart, btn, fmtDate, pct } from "../ui";

interface EventSummary {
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
  attendees?: { isCheckedIn: boolean }[];
}

const checked = (e: EventSummary) => e.attendees?.filter((a) => a.isCheckedIn).length || 0;

export default function DashboardPage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(true);
  const [name, setName] = useState("");
  const [events, setEvents] = useState<EventSummary[]>([]);

  useEffect(() => {
    (async () => {
      try {
        const authRes = await fetch("/api/organizer/me");
        if (!authRes.ok) return router.push("/organizer/login");
        const authData = await authRes.json();
        setName(authData.organizer?.name?.split(" ")[0] || "");
        const res = await fetch("/api/organizer/events");
        if (res.ok) setEvents((await res.json()).events || []);
      } catch (err) {
        console.error("Load data error:", err);
      } finally {
        setIsLoading(false);
      }
    })();
  }, [router]);

  const stats = useMemo(() => {
    const rsvps = events.reduce((s, e) => s + e._count.attendees, 0);
    const checkedIn = events.reduce((s, e) => s + checked(e), 0);
    return { rsvps, checkedIn, live: events.filter((e) => e.isActive && !e.isCompleted).length };
  }, [events]);

  const live = events.find((e) => e.isActive && !e.isCompleted) || null;

  if (isLoading) return <Loader />;

  return (
    <Page>
      <PageHeader
        title={name ? `Hey ${name}` : "Overview"}
        subtitle="Everything happening across your events."
        actions={
          <Link href="/organizer/events/new" className={btn.brand}>
            + New event
          </Link>
        }
      />

      <StatRow
        items={[
          { label: "Events", value: events.length, hint: `${stats.live} live` },
          { label: "Total RSVPs", value: stats.rsvps },
          { label: "Checked in", value: stats.checkedIn },
          { label: "Show-up rate", value: `${pct(stats.checkedIn, stats.rsvps)}%`, hint: "checked in ÷ RSVPs" },
        ]}
      />

      {live ? (
        <Card className="mb-6">
          <div className="p-5 flex items-start justify-between gap-6 flex-wrap">
            <div className="min-w-0">
              <div className="flex items-center gap-2 mb-1.5">
                <EventStatus e={live} />
                <FormStatus e={live} />
              </div>
              <h2 className="text-lg font-bold text-[#1c1917]">{live.name}</h2>
              <p className="text-sm text-[#78716c] mt-0.5">
                {fmtDate(live.date, { weekday: "short", month: "short", day: "numeric" })} · {live.time} · {live.location}
              </p>
            </div>
            <div className="flex gap-2 flex-wrap">
              <CopyRsvpLink eventId={live.id} />
              <Link href="/organizer/scan" className={btn.secondary}>Open scanner</Link>
              <Link href={`/organizer/events/${live.id}`} className={btn.primary}>Manage</Link>
            </div>
          </div>
          <div className="px-5 py-4 border-t border-[#f0efed] grid grid-cols-3 gap-6 items-center">
            <div>
              <p className="text-xs text-[#78716c]">RSVPs</p>
              <p className="text-xl font-bold tabular-nums text-[#1c1917]">{live._count.attendees}</p>
            </div>
            <div>
              <p className="text-xs text-[#78716c]">Checked in</p>
              <p className="text-xl font-bold tabular-nums text-[#1c1917]">{checked(live)}</p>
            </div>
            <div>
              <p className="text-xs text-[#78716c] mb-2">Check-in progress</p>
              <Progress value={checked(live)} total={live._count.attendees} />
            </div>
          </div>
        </Card>
      ) : (
        <Card className="mb-6">
          <Empty
            title="No live event"
            text="Mark an event as live to track it here."
            action={<Link href="/organizer/events" className={btn.secondary}>Go to events</Link>}
          />
        </Card>
      )}

      {events.some((e) => e._count.attendees > 0) && (
        <Card className="mb-6">
          <CardHeader
            title="Turnout by event"
            action={
              <span className="flex items-center gap-3 text-xs text-[#78716c]">
                <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-sm bg-[#e7e5e4]" />RSVP’d</span>
                <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-sm bg-[#ec3750]" />Came</span>
              </span>
            }
          />
          <div className="px-5 pt-9 pb-4">
            <BarChart
              height={140}
              data={[...events]
                .slice(0, 12)
                .reverse()
                .map((e) => ({ label: fmtDate(e.date, { month: "short", day: "numeric" }), value: e._count.attendees, sub: checked(e) }))}
            />
          </div>
        </Card>
      )}

      <Card className="overflow-hidden">
        <CardHeader
          title="Recent events"
          action={<Link href="/organizer/events" className="text-sm font-medium text-[#57534e] hover:text-[#1c1917]">View all →</Link>}
        />
        {events.length === 0 ? (
          <Empty title="No events yet" text="Create your first event to start collecting RSVPs." />
        ) : (
          <table className="w-full">
            <thead>
              <tr>
                <Th>Event</Th>
                <Th>Date</Th>
                <Th>Status</Th>
                <Th className="text-right">RSVPs</Th>
                <Th>Check-in</Th>
              </tr>
            </thead>
            <tbody>
              {events.slice(0, 6).map((e) => (
                <tr key={e.id} onClick={() => router.push(`/organizer/events/${e.id}`)} className="cursor-pointer hover:bg-[#fafaf9]">
                  <Td className="font-semibold">{e.name}</Td>
                  <Td className="text-[#57534e] whitespace-nowrap">{fmtDate(e.date)}</Td>
                  <Td><EventStatus e={e} /></Td>
                  <Td className="text-right tabular-nums">{e._count.attendees}</Td>
                  <Td className="w-48"><Progress value={checked(e)} total={e._count.attendees} /></Td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Card>
    </Page>
  );
}

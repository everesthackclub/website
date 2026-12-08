"use client";

import { useState, useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import { Page, PageHeader, StatRow, Card, Th, Td, Empty, Loader, SearchInput, Progress, btn, fmtDate, pct, downloadCsv } from "../ui";

interface Hacker {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  class: string;
  section: string;
  joinedAt: string;
  totalEvents: number;
  totalCheckIns: number;
  events: { id: string; name: string; date: string; isCheckedIn: boolean; isCompleted: boolean }[];
}

export default function HackersPage() {
  const router = useRouter();
  const [hackers, setHackers] = useState<Hacker[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [q, setQ] = useState("");
  const [cls, setCls] = useState("all");

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch("/api/organizer/hackers");
        if (res.status === 401) return router.push("/organizer/login");
        if (res.ok) setHackers((await res.json()).hackers || []);
      } catch (err) {
        console.error("Load hackers error:", err);
      } finally {
        setIsLoading(false);
      }
    })();
  }, [router]);

  const classes = useMemo(
    () => Array.from(new Set(hackers.map((h) => h.class))).sort((a, b) => a.localeCompare(b, undefined, { numeric: true })),
    [hackers]
  );

  const rows = useMemo(() => {
    const s = q.trim().toLowerCase();
    return hackers.filter(
      (h) =>
        (cls === "all" || h.class === cls) &&
        (!s || `${h.firstName} ${h.lastName}`.toLowerCase().includes(s) || h.email.toLowerCase().includes(s) || h.phone.includes(s))
    );
  }, [hackers, q, cls]);

  if (isLoading) return <Loader />;

  const regs = hackers.reduce((s, h) => s + h.totalEvents, 0);
  const checks = hackers.reduce((s, h) => s + h.totalCheckIns, 0);
  const regulars = hackers.filter((h) => h.totalCheckIns >= 2).length;

  return (
    <Page>
      <PageHeader
        title="Hackers"
        subtitle="Everyone who has RSVP’d to any event, grouped by email."
        actions={
          <button
            className={btn.secondary}
            disabled={rows.length === 0}
            onClick={() =>
              downloadCsv("hackers.csv", [
                ["First name", "Last name", "Email", "Phone", "Class", "Section", "Events RSVP'd", "Events attended", "First RSVP"],
                ...rows.map((h) => [h.firstName, h.lastName, h.email, h.phone, h.class, h.section, h.totalEvents, h.totalCheckIns, fmtDate(h.joinedAt)]),
              ])
            }
          >
            Export {rows.length !== hackers.length ? "filtered " : ""}CSV
          </button>
        }
      />

      <StatRow
        items={[
          { label: "Hackers", value: hackers.length },
          { label: "Registrations", value: regs },
          { label: "Show-up rate", value: `${pct(checks, regs)}%`, hint: `${checks} check-ins` },
          { label: "Regulars", value: regulars, hint: "came to 2+ events" },
        ]}
      />

      <Card className="overflow-hidden">
        <div className="flex items-center justify-between gap-3 px-5 h-14 border-b border-[#f0efed]">
          <p className="text-sm font-semibold text-[#1c1917]">
            {rows.length === hackers.length ? `${hackers.length} hackers` : `${rows.length} of ${hackers.length}`}
          </p>
          <div className="flex items-center gap-2">
            <select
              value={cls}
              onChange={(e) => setCls(e.target.value)}
              className="h-9 px-3 rounded-lg border border-[#e7e5e4] bg-white text-sm text-[#1c1917] focus:outline-none"
            >
              <option value="all">All classes</option>
              {classes.map((c) => (
                <option key={c} value={c}>Class {c}</option>
              ))}
            </select>
            <SearchInput value={q} onChange={setQ} placeholder="Search name, email, phone" />
          </div>
        </div>

        {rows.length === 0 ? (
          <Empty title={hackers.length === 0 ? "No hackers yet" : "No matches"} text={hackers.length === 0 ? "They’ll show up here once people RSVP." : undefined} />
        ) : (
          <table className="w-full">
            <thead>
              <tr>
                <Th>Name</Th>
                <Th>Contact</Th>
                <Th>Class</Th>
                <Th className="text-right">Events</Th>
                <Th>Attendance</Th>
                <Th>Last event</Th>
              </tr>
            </thead>
            <tbody>
              {rows.map((h) => {
                const last = [...h.events].sort((a, b) => +new Date(b.date) - +new Date(a.date))[0];
                return (
                  <tr key={h.id} className="hover:bg-[#fafaf9]">
                    <Td>
                      <p className="font-semibold whitespace-nowrap">{h.firstName} {h.lastName}</p>
                      <p className="text-xs text-[#78716c]">Joined {fmtDate(h.joinedAt)}</p>
                    </Td>
                    <Td>
                      <p>{h.email}</p>
                      <p className="text-xs text-[#78716c] tabular-nums">{h.phone}</p>
                    </Td>
                    <Td className="whitespace-nowrap text-[#57534e]">{h.class}{h.section ? ` · ${h.section}` : ""}</Td>
                    <Td className="text-right tabular-nums font-medium">{h.totalEvents}</Td>
                    <Td className="w-44">
                      <Progress value={h.totalCheckIns} total={h.totalEvents} />
                      <p className="text-xs text-[#a8a29e] mt-1 tabular-nums">{h.totalCheckIns} of {h.totalEvents} attended</p>
                    </Td>
                    <Td>
                      {last && (
                        <>
                          <p className="truncate max-w-[180px]">{last.name}</p>
                          <p className={`text-xs ${last.isCheckedIn ? "text-green-700" : "text-[#78716c]"}`}>
                            {last.isCheckedIn ? "Attended" : "Didn’t check in"}
                          </p>
                        </>
                      )}
                    </Td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </Card>
    </Page>
  );
}

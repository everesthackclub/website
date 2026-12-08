"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { QRCodeSVG } from "qrcode.react";
import DraggableSticker from "./DraggableSticker";
import TicketStage from "./TicketStage";
import { WHATSAPP_URL } from "../lib/site";

interface Attendee {
  firstName: string;
  lastName: string;
  class: string;
  section: string;
  ticketToken: string;
  isCheckedIn: boolean;
  checkedInAt: string | null;
  event: { name: string; date: string; time: string; location: string };
}

const fmtDate = (d: string) =>
  new Date(d).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", year: "numeric" });

// little uppercase label + value pair on the ticket
function Field({ label, value, className = "" }: { label: string; value: string; className?: string }) {
  return (
    <div className={`min-w-0 ${className}`}>
      <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-white/60">{label}</p>
      <p className="mt-1 text-base sm:text-lg font-bold leading-tight text-white break-words">{value || "—"}</p>
    </div>
  );
}

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative min-h-screen bg-grid overflow-x-clip">
      <Image src="/topbar-everest.svg" alt="" role="presentation" width={1920} height={80} className="h-auto w-full" priority />
      {children}
    </div>
  );
}

export default function TicketView({ token }: { token: string | null }) {
  const [attendee, setAttendee] = useState<Attendee | null>(null);
  const [error, setError] = useState(token ? "" : "No ticket found. RSVP for an event to get one.");

  useEffect(() => {
    if (!token) return;
    fetch(`/api/rsvp/ticket?token=${encodeURIComponent(token)}`)
      .then(async (r) => {
        const data = await r.json();
        if (!r.ok) throw new Error(data.error || "Couldn't load your ticket");
        setAttendee(data.attendee);
      })
      .catch((e: Error) => setError(e.message === "Failed to fetch" ? "Network error, try again." : e.message));
  }, [token]);

  if (error) {
    return (
      <Shell>
        <div className="mx-auto max-w-md px-6 py-24 text-center">
          <div className="mx-auto mb-6 w-fit">
            <DraggableSticker src="/stickers/classic/orpheus-boba.png" alt="" width={120} className="-rotate-6" />
          </div>
          <h1 className="text-4xl font-black text-[#473b47]">no ticket yet</h1>
          <p className="mt-3 text-lg text-[#473b47]/80">{error}</p>
          <Link
            href="/events"
            className="mt-8 inline-flex h-12 items-center rounded-full bg-[#e11d48] px-6 text-lg font-bold text-white transition hover:scale-105 active:scale-100"
          >
            find an event →
          </Link>
        </div>
      </Shell>
    );
  }

  if (!attendee) {
    return (
      <Shell>
        <div className="flex flex-col items-center justify-center py-40">
          <div className="h-12 w-12 animate-spin rounded-full border-4 border-[#e11d48] border-t-transparent" />
          <p className="mt-4 font-bold text-[#473b47]">printing your ticket…</p>
        </div>
      </Shell>
    );
  }

  const name = `${attendee.firstName} ${attendee.lastName}`.trim();
  const ticketNo = attendee.ticketToken.replace(/-/g, "").slice(0, 8).toUpperCase();
  const classLine = [attendee.class && `Class ${attendee.class}`, attendee.section && `Sec ${attendee.section}`].filter(Boolean).join(" · ");

  return (
    <Shell>
      {/* stickers around the page — drag them around */}
      <div className="pointer-events-none absolute inset-0 z-10 max-md:hidden">
        <div className="absolute top-28 left-[6%]">
          <DraggableSticker src="/stickers/classic/hack-camp.png" alt="" width={120} className="-rotate-12" />
        </div>
        <div className="absolute top-36 right-[7%]">
          <DraggableSticker src="/stickers/classic/orpheus-skateboarding.png" alt="" width={130} className="rotate-6" />
        </div>
        <div className="absolute bottom-40 left-[8%]">
          <DraggableSticker src="/stickers/classic/ship.png" alt="" width={110} className="rotate-6" />
        </div>
        <div className="absolute bottom-28 right-[9%]">
          <DraggableSticker src="/stickers/classic/juice.png" alt="" width={110} className="-rotate-6" />
        </div>
      </div>

      <main className="relative mx-auto max-w-4xl px-5 pt-10 pb-24">
        <div className="mb-10 text-center">
          <p className="inline-flex items-center gap-2 rounded-full border-2 border-[#473b47] bg-white px-4 py-1.5 text-sm font-bold text-[#473b47]">
            <span className={`h-2 w-2 rounded-full ${attendee.isCheckedIn ? "bg-[#65c3b5]" : "bg-[#e11d48] animate-pulse"}`} />
            {attendee.isCheckedIn ? "checked in — have fun!" : "rsvp confirmed"}
          </p>
          <h1 className="mt-5 text-5xl sm:text-7xl font-black tracking-tight text-[#473b47]">
            you&apos;re <span className="text-[#e11d48]">in</span>, {attendee.firstName.toLowerCase() || "hacker"}!
          </h1>
          <p className="mt-3 text-lg text-[#473b47]/80">Show the QR at the door. Screenshot it so it works offline.</p>
        </div>

        {/* THE TICKET */}
        <TicketStage storageKey={`ticket-opened-${attendee.ticketToken}`} eventName={attendee.event.name}>
          <div className="relative flex flex-col md:flex-row rounded-[28px] shadow-[12px_12px_0_0_#473b47] border-4 border-[#473b47]">
            {/* main part */}
            <div className="relative flex-1 overflow-hidden rounded-t-[24px] md:rounded-l-[24px] md:rounded-tr-none bg-[#1c1917] text-white">
              <div
                className="absolute inset-0 opacity-[0.08]"
                style={{ backgroundImage: "radial-gradient(circle at 1px 1px, white 1px, transparent 0)", backgroundSize: "20px 20px" }}
              />
              <div className="absolute -top-24 -right-24 h-72 w-72 rounded-full bg-[#e11d48] opacity-40 blur-3xl" />
              <div className="absolute -bottom-28 -left-20 h-72 w-72 rounded-full bg-[#5e6fe5] opacity-30 blur-3xl" />
              <div className="holo-strip h-2 w-full" />
              <div
                className="pointer-events-none absolute inset-0 opacity-40 mix-blend-color-dodge"
                style={{
                  backgroundImage:
                    "linear-gradient(115deg, transparent 25%, rgba(255,0,128,.35) 38%, rgba(0,255,255,.3) 48%, rgba(255,230,0,.25) 56%, transparent 70%)",
                  backgroundSize: "250% 250%",
                  backgroundPosition: "var(--mx, 50%) var(--my, 50%)",
                }}
              />

              <div className="relative p-7 sm:p-10">
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-white ring-2 ring-white/30 shadow-[0_0_0_4px_rgba(255,255,255,.08)]">
                      <Image src="/Image/logo-badge.png" alt="" width={44} height={44} unoptimized className="h-11 w-11" />
                    </span>
                    <p className="font-mono text-xs uppercase tracking-[0.3em] text-white/70">everest hack club</p>
                  </div>
                  <p className="rounded-md border border-white/30 px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.2em] text-white/70">
                    admit one
                  </p>
                </div>

                <h2 className="mt-8 text-4xl sm:text-6xl font-black leading-[0.95] tracking-tight">{attendee.event.name}</h2>

                <div className="mt-8 grid grid-cols-2 sm:grid-cols-3 gap-x-6 gap-y-5">
                  <Field label="date" value={fmtDate(attendee.event.date)} />
                  <Field label="time" value={attendee.event.time} />
                  <Field label="venue" value={attendee.event.location} className="col-span-2 sm:col-span-1" />
                </div>

                <div className="mt-8 border-t border-dashed border-white/20 pt-6 flex items-end justify-between gap-4">
                  <div className="min-w-0">
                    <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-white/60">hacker</p>
                    <p className="mt-1 text-3xl sm:text-4xl font-black leading-tight break-words">{name}</p>
                    {classLine && <p className="mt-1 font-bold text-white/70">{classLine}</p>}
                  </div>
                  <p className="shrink-0 font-mono text-sm text-[#e11d48] font-bold">#{ticketNo}</p>
                </div>
              </div>

              {attendee.isCheckedIn && (
                <div className="pointer-events-none absolute right-6 bottom-24 sm:right-10 sm:bottom-28 animate-[stampIn_.5s_ease-out_.4s_both] rounded-xl border-4 border-[#65c3b5] px-4 py-1.5 font-black uppercase tracking-widest text-[#65c3b5] text-2xl opacity-90">
                  checked in
                </div>
              )}
            </div>

            {/* perforation */}
            <div className="relative h-0 md:h-auto md:w-0">
              <div className="absolute inset-x-6 top-0 border-t-4 border-dashed border-[#473b47]/30 md:inset-x-auto md:inset-y-6 md:left-0 md:top-auto md:border-t-0 md:border-l-4" />
              <span className="absolute -left-[22px] -top-[18px] h-9 w-9 rounded-full border-4 border-[#473b47] bg-[#f3faff] [clip-path:inset(0_0_0_50%)] md:-top-[22px] md:-left-[18px] md:[clip-path:inset(50%_0_0_0)]" />
              <span className="absolute -right-[22px] -top-[18px] h-9 w-9 rounded-full border-4 border-[#473b47] bg-[#f3faff] [clip-path:inset(0_50%_0_0)] md:right-auto md:top-auto md:-bottom-[22px] md:-left-[18px] md:[clip-path:inset(0_0_50%_0)]" />
            </div>

            {/* stub */}
            <div className="flex flex-col items-center justify-center gap-4 rounded-b-[24px] md:rounded-r-[24px] md:rounded-bl-none bg-white p-7 md:w-72">
              <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-[#473b47]/60">scan at the door</p>
              <div className={`rounded-2xl border-4 border-[#473b47] bg-white p-3 ${attendee.isCheckedIn ? "opacity-60" : ""}`}>
                <QRCodeSVG value={attendee.ticketToken} size={180} level="H" fgColor="#1c1917" />
              </div>
              <p className="font-mono text-xs font-bold text-[#473b47]">#{ticketNo}</p>
              <div className="flex items-center gap-1.5">
                {Array.from({ length: 18 }).map((_, i) => (
                  <span key={i} className="h-6 bg-[#473b47]" style={{ width: [2, 4, 1, 3, 2, 1][i % 6] }} />
                ))}
              </div>
            </div>
          </div>
        </TicketStage>

        {/* what to bring */}
        <div className="mt-14 grid gap-4 sm:grid-cols-3">
          {[
            { k: "💻", t: "laptop + charger", d: "All the building happens on your machine." },
            { k: "📸", t: "screenshot this", d: "So your QR works even without internet." },
            { k: "🧠", t: "zero experience ok", d: "Beginners welcome. Just bring curiosity." },
          ].map((x) => (
            <div key={x.t} className="rounded-2xl border-4 border-[#473b47] bg-white p-5 shadow-[6px_6px_0_0_#473b47]">
              <p className="text-2xl">{x.k}</p>
              <p className="mt-2 text-lg font-black text-[#473b47]">{x.t}</p>
              <p className="mt-1 text-[#473b47]/80">{x.d}</p>
            </div>
          ))}
        </div>

        <div className="mt-10 flex flex-wrap justify-center gap-3">
          <a
            href={WHATSAPP_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-12 items-center rounded-full bg-[#e11d48] px-6 font-bold text-white transition hover:scale-105 active:scale-100"
          >
            questions? WhatsApp us
          </a>
          <Link
            href="/events"
            className="inline-flex h-12 items-center rounded-full border-4 border-[#473b47] bg-white px-6 font-bold text-[#473b47] transition hover:scale-105 active:scale-100"
          >
            more events
          </Link>
        </div>
      </main>
    </Shell>
  );
}

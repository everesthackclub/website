"use client";

import { use, useEffect, useState, FormEvent } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import DraggableSticker from "@/app/components/DraggableSticker";

interface Event {
  id: string;
  name: string;
  description?: string;
  date: string;
  time: string;
  location: string;
  isFormOpen: boolean;
  isCompleted: boolean;
}

type Form = { firstName: string; lastName: string; email: string; phone: string; class: string; section: string };
const EMPTY: Form = { firstName: "", lastName: "", email: "", phone: "", class: "", section: "" };

const fmtDate = (d: string) => new Date(d).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative min-h-screen bg-grid overflow-x-clip">
      <Image src="/topbar-everest.svg" alt="" role="presentation" width={1920} height={80} className="h-auto w-full" priority />
      {children}
    </div>
  );
}

function Notice({ sticker, title, text }: { sticker: string; title: string; text: string }) {
  return (
    <Shell>
      <div className="mx-auto max-w-md px-6 py-24 text-center">
        <div className="mx-auto mb-6 w-fit">
          <DraggableSticker src={sticker} alt="" width={130} className="-rotate-6" />
        </div>
        <h1 className="text-4xl sm:text-5xl font-black text-[#473b47]">{title}</h1>
        <p className="mt-3 text-lg text-[#473b47]/80">{text}</p>
        <Link
          href="/events"
          className="mt-8 inline-flex h-12 items-center rounded-full bg-[#e11d48] px-6 text-lg font-bold text-white shadow-[4px_4px_0_0_#473b47] transition hover:scale-105 active:scale-100"
        >
          see all events →
        </Link>
      </div>
    </Shell>
  );
}

const inputCls =
  "w-full rounded-xl border-4 border-[#473b47] bg-white px-4 py-3 text-lg font-bold text-[#473b47] placeholder:font-medium placeholder:text-[#473b47]/35 outline-none transition-all focus:-translate-y-0.5 focus:shadow-[4px_4px_0_0_#e11d48] focus:border-[#e11d48]";

function Label({ htmlFor, children, hint }: { htmlFor?: string; children: React.ReactNode; hint?: string }) {
  return (
    <label htmlFor={htmlFor} className="mb-2 flex items-baseline justify-between gap-2">
      <span className="font-black text-[#473b47]">{children}</span>
      {hint && <span className="text-xs font-semibold text-[#473b47]/50">{hint}</span>}
    </label>
  );
}

/** mini version of the real ticket that fills in as you type */
function TicketPreview({ event, form, done }: { event: Event; form: Form; done: number }) {
  const name = `${form.firstName} ${form.lastName}`.trim();
  const classLine = [form.class && `Class ${form.class}`, form.section && `Sec ${form.section}`].filter(Boolean).join(" · ");
  return (
    <div className="relative">
      <p className="mb-3 text-center font-mono text-[11px] font-bold uppercase tracking-[0.3em] text-[#473b47]/60">
        your ticket · live preview
      </p>
      <div className="relative overflow-hidden rounded-[22px] border-4 border-[#473b47] bg-[#1c1917] text-white shadow-[8px_8px_0_0_#473b47] -rotate-1">
        <div
          className="absolute inset-0 opacity-[0.08]"
          style={{ backgroundImage: "radial-gradient(circle at 1px 1px, white 1px, transparent 0)", backgroundSize: "18px 18px" }}
        />
        <div className="absolute -top-20 -right-20 h-56 w-56 rounded-full bg-[#e11d48] opacity-40 blur-3xl" />
        <div className="absolute -bottom-24 -left-16 h-56 w-56 rounded-full bg-[#5e6fe5] opacity-30 blur-3xl" />
        <div className="holo-strip h-1.5 w-full" />

        <div className="relative p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="grid h-9 w-9 place-items-center rounded-full bg-white">
                <Image src="/Image/logo-badge.png" alt="" width={34} height={34} unoptimized className="h-8 w-8" />
              </span>
              <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-white/70">everest hack club</p>
            </div>
            <p className="rounded border border-white/30 px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-[0.2em] text-white/70">admit one</p>
          </div>

          <p className="mt-5 text-3xl font-black leading-[0.95] tracking-tight">{event.name}</p>
          <p className="mt-2 text-sm font-bold text-white/70">
            {fmtDate(event.date)} · {event.time}
          </p>

          <div className="mt-5 border-t border-dashed border-white/20 pt-4">
            <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-white/60">hacker</p>
            <p className={`mt-1 text-2xl font-black leading-tight break-words transition-all ${name ? "" : "text-white/25"}`}>
              {name || "your name here"}
            </p>
            <p className={`mt-0.5 text-sm font-bold ${classLine ? "text-white/70" : "text-white/25"}`}>{classLine || "class · section"}</p>
          </div>
        </div>

        {/* perforation + locked QR */}
        <div className="relative border-t-4 border-dashed border-white/15 bg-white/[0.04] px-6 py-4 flex items-center gap-4">
          <div className="relative grid h-16 w-16 shrink-0 place-items-center overflow-hidden rounded-lg bg-white">
            <div
              className="absolute inset-1 blur-[3px] opacity-70"
              style={{
                backgroundImage:
                  "repeating-linear-gradient(0deg, #1c1917 0 3px, transparent 3px 6px), repeating-linear-gradient(90deg, #1c1917 0 3px, transparent 3px 7px)",
              }}
            />
            <span className="relative text-xl">{done === 6 ? "✨" : "🔒"}</span>
          </div>
          <div className="min-w-0">
            <p className="font-black leading-tight">{done === 6 ? "ready to print!" : "QR unlocks after RSVP"}</p>
            <p className="text-sm text-white/60">{done}/6 details filled</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function EventRSVPPage({ params }: { params: Promise<{ eventId: string }> }) {
  const { eventId } = use(params);
  const router = useRouter();
  const [event, setEvent] = useState<Event | null | undefined>(undefined);
  const [form, setForm] = useState<Form>(EMPTY);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [shakeKey, setShakeKey] = useState(0);

  useEffect(() => {
    fetch("/api/events")
      .then((r) => r.json())
      .then((data) => setEvent((data.events as Event[] | undefined)?.find((e) => e.id === eventId) ?? null))
      .catch(() => setEvent(null));
  }, [eventId]);

  const set = (k: keyof Form, v: string) => setForm((f) => ({ ...f, [k]: v }));
  const onChange = (e: React.ChangeEvent<HTMLInputElement>) => set(e.target.name as keyof Form, e.target.value);
  const done = (Object.values(form) as string[]).filter((v) => v.trim()).length;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setIsSubmitting(true);
    try {
      const res = await fetch("/api/rsvp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, eventId }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Couldn't save your RSVP, try again.");
        setShakeKey((k) => k + 1);
        setIsSubmitting(false);
        return;
      }
      const expires = new Date();
      expires.setFullYear(expires.getFullYear() + 1);
      document.cookie = `ticketToken=${data.ticketToken}; expires=${expires.toUTCString()}; path=/; SameSite=Lax`;
      router.push("/dashboard");
    } catch {
      setError("Network error, try again.");
      setShakeKey((k) => k + 1);
      setIsSubmitting(false);
    }
  };

  if (event === undefined) {
    return (
      <Shell>
        <div className="flex flex-col items-center justify-center py-40">
          <div className="h-12 w-12 animate-spin rounded-full border-4 border-[#e11d48] border-t-transparent" />
          <p className="mt-4 font-bold text-[#473b47]">loading the event…</p>
        </div>
      </Shell>
    );
  }
  if (event === null) return <Notice sticker="/stickers/classic/orpheus-boba.png" title="event not found" text="This link doesn't match any event. It may have been removed." />;
  if (event.isCompleted) return <Notice sticker="/stickers/classic/sledding.png" title="this one's over!" text="This event has already happened. Catch the next one — we meet every week." />;
  if (!event.isFormOpen) return <Notice sticker="/stickers/classic/jetlag.png" title="rsvps are closed" text="Registration for this event isn't open right now. Check back soon or ask us on WhatsApp." />;

  return (
    <Shell>
      {/* stickers */}
      <div className="pointer-events-none absolute inset-0 z-10 max-lg:hidden">
        <div className="absolute top-28 left-[4%]">
          <DraggableSticker src="/stickers/classic/hack-camp.png" alt="" width={110} className="-rotate-12" />
        </div>
        <div className="absolute top-32 right-[4%]">
          <DraggableSticker src="/stickers/classic/orpheus-skateboarding.png" alt="" width={120} className="rotate-6" />
        </div>
        <div className="absolute bottom-24 left-[3%]">
          <DraggableSticker src="/stickers/classic/juice.png" alt="" width={100} className="rotate-6" />
        </div>
      </div>

      <main className="relative mx-auto max-w-5xl px-5 pt-8 pb-24">
        <Link href="/events" className="inline-flex items-center gap-1 font-bold text-[#473b47]/60 hover:text-[#473b47] transition-colors">
          ← all events
        </Link>

        <div className="mt-6 mb-10 text-center">
          <p className="inline-flex items-center gap-2 rounded-full border-2 border-[#473b47] bg-white px-4 py-1.5 text-sm font-bold text-[#473b47]">
            <span className="h-2 w-2 rounded-full bg-[#65c3b5] animate-pulse" />
            rsvps open · free for everyone
          </p>
          <h1 className="mt-5 text-5xl sm:text-7xl font-black tracking-tight text-[#473b47]">
            grab your <span className="text-[#e11d48]">ticket</span>
          </h1>
          <p className="mt-3 text-2xl sm:text-3xl font-black text-[#473b47]">{event.name}</p>
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            {[
              { t: `📅 ${fmtDate(event.date)}`, c: "#e11d48" },
              { t: `⏰ ${event.time}`, c: "#5e6fe5" },
              { t: `📍 ${event.location}`, c: "#65c3b5" },
            ].map((x) => (
              <span key={x.t} className="rounded-full px-4 py-1.5 text-sm font-bold text-white" style={{ background: x.c }}>
                {x.t}
              </span>
            ))}
          </div>
          {event.description && <p className="mx-auto mt-4 max-w-xl text-lg text-[#473b47]/80">{event.description}</p>}
        </div>

        <div className="grid items-start gap-10 lg:grid-cols-[1.15fr_1fr]">
          {/* form */}
          <form
            onSubmit={handleSubmit}
            className="lg:order-1 rounded-3xl border-4 border-[#473b47] bg-white p-6 sm:p-8 shadow-[10px_10px_0_0_#473b47]"
          >
            {/* progress */}
            <div className="mb-7">
              <div className="mb-2 flex items-center justify-between text-sm font-black text-[#473b47]">
                <span>{done === 6 ? "all set! 🎉" : "printing your ticket…"}</span>
                <span className="font-mono">{Math.round((done / 6) * 100)}%</span>
              </div>
              <div className="h-4 overflow-hidden rounded-full border-[3px] border-[#473b47] bg-[#f3faff]">
                <div className="holo-strip h-full transition-[width] duration-500 ease-out" style={{ width: `${(done / 6) * 100}%` }} />
              </div>
            </div>

            <div className="space-y-5">
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <Label htmlFor="firstName">first name</Label>
                  <input id="firstName" name="firstName" value={form.firstName} onChange={onChange} required autoComplete="given-name" placeholder="Aarav" className={inputCls} />
                </div>
                <div>
                  <Label htmlFor="lastName">last name</Label>
                  <input id="lastName" name="lastName" value={form.lastName} onChange={onChange} required autoComplete="family-name" placeholder="Shrestha" className={inputCls} />
                </div>
              </div>

              <div>
                <Label htmlFor="email" hint="your ticket is tied to this">email</Label>
                <input id="email" name="email" type="email" value={form.email} onChange={onChange} required autoComplete="email" placeholder="you@example.com" className={inputCls} />
              </div>

              <div>
                <Label htmlFor="phone" hint="only for event updates">phone</Label>
                <div className="flex">
                  <span className="grid shrink-0 place-items-center whitespace-nowrap rounded-l-xl border-4 border-r-0 border-[#473b47] bg-[#f3faff] px-3 font-black text-[#473b47]">+977</span>
                  <input
                    id="phone"
                    name="phone"
                    type="tel"
                    inputMode="numeric"
                    value={form.phone}
                    onChange={onChange}
                    required
                    autoComplete="tel-national"
                    placeholder="98XXXXXXXX"
                    className={`${inputCls} rounded-l-none`}
                  />
                </div>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <Label htmlFor="class">class</Label>
                  <input id="class" name="class" value={form.class} onChange={onChange} required placeholder="10" className={inputCls} />
                </div>
                <div>
                  <Label htmlFor="section">section</Label>
                  <input id="section" name="section" value={form.section} onChange={onChange} required placeholder="A" className={inputCls} />
                </div>
              </div>

              {error && (
                <div key={shakeKey} className="animate-shake flex items-center gap-3 rounded-xl border-4 border-[#e11d48] bg-[#fff1f3] p-4">
                  <span className="text-2xl">😬</span>
                  <p className="font-bold text-[#be123c]">{error}</p>
                </div>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                className="group relative w-full overflow-hidden rounded-2xl border-4 border-[#473b47] bg-[#e11d48] px-6 py-4 text-xl font-black text-white shadow-[6px_6px_0_0_#473b47] transition-all hover:-translate-y-0.5 hover:shadow-[8px_8px_0_0_#473b47] active:translate-x-1 active:translate-y-1 active:shadow-[2px_2px_0_0_#473b47] disabled:cursor-wait"
              >
                {isSubmitting && (
                  <span
                    className="absolute inset-0 opacity-30"
                    style={{
                      backgroundImage: "repeating-linear-gradient(-45deg, white 0 12px, transparent 12px 24px)",
                      backgroundSize: "200% 100%",
                      animation: "holo 1s linear infinite",
                    }}
                  />
                )}
                <span className="relative">{isSubmitting ? "printing your ticket…" : "🎟  print my ticket →"}</span>
              </button>
              <p className="text-center text-sm font-semibold text-[#473b47]/50">Free. Takes 30 seconds. You&apos;ll get a QR ticket right away.</p>

              <Link
                href="/guide"
                className="flex items-center gap-3 rounded-xl border-4 border-dashed border-[#5e6fe5] bg-[#f3faff] p-4 text-[#473b47] transition-colors hover:bg-[#e8f3ff]"
              >
                <span className="text-2xl">📖</span>
                <span className="min-w-0 flex-1">
                  <span className="block font-black">new here or missed a workshop?</span>
                  <span className="block text-sm font-semibold text-[#473b47]/70">Catch up with our web dev recap guide before the event.</span>
                </span>
                <span className="font-black text-[#5e6fe5]">→</span>
              </Link>
            </div>
          </form>

          {/* live preview */}
          <div className="hidden lg:block lg:order-2 lg:sticky lg:top-8">
            <TicketPreview event={event} form={form} done={done} />
          </div>
        </div>
      </main>
    </Shell>
  );
}

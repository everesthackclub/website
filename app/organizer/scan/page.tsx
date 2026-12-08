"use client";

import { FormEvent, useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { BrowserQRCodeReader, IScannerControls } from "@zxing/browser";

interface Event {
  id: string;
  name: string;
  date: string;
  isActive: boolean;
}

interface Person {
  firstName: string;
  lastName: string;
  class?: string;
  section?: string;
}

type Kind = "ok" | "already" | "error";
interface Result {
  id: number;
  kind: Kind;
  title: string;
  person?: Person;
  note?: string;
}

interface Recent {
  at: number;
  kind: Kind;
  name: string;
  note: string;
}

const RED = "#e11d48";
const RESULT_MS = 1600; // how long the result card stays up
const SAME_CODE_MS = 3500; // ignore the same QR for this long so one ticket isn't sent twice

const fullName = (p?: Person) => (p ? `${p.firstName} ${p.lastName}`.trim() : "");

export default function ScannerPage() {
  const router = useRouter();
  const videoRef = useRef<HTMLVideoElement>(null);
  const controlsRef = useRef<IScannerControls | null>(null);
  const inFlightRef = useRef(false);
  const lastRef = useRef({ token: "", at: 0 });
  const audioRef = useRef<AudioContext | null>(null);
  const hideTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const codeInputRef = useRef<HTMLInputElement>(null);

  const [ready, setReady] = useState(false);
  const [events, setEvents] = useState<Event[]>([]);
  const [eventId, setEventId] = useState("");
  const [camState, setCamState] = useState<"starting" | "on" | "error">("starting");
  const [camError, setCamError] = useState("");
  const [checking, setChecking] = useState(false);
  const [result, setResult] = useState<Result | null>(null);
  const [recent, setRecent] = useState<Recent[]>([]);
  const [code, setCode] = useState("");
  const [panelOpen, setPanelOpen] = useState(false);
  const [codeOpen, setCodeOpen] = useState(false);

  // auth + events
  useEffect(() => {
    (async () => {
      try {
        const me = await fetch("/api/organizer/me");
        if (!me.ok) return router.push("/organizer/login");
        const data = await (await fetch("/api/events")).json();
        const open: Event[] = (data.events || [])
          .filter((e: Event & { isCompleted?: boolean }) => !e.isCompleted)
          .sort((a: Event, b: Event) => Number(b.isActive) - Number(a.isActive));
        setEvents(open);
        setEventId(open.find((e) => e.isActive)?.id ?? open[0]?.id ?? "");
        setReady(true);
      } catch {
        router.push("/organizer/login");
      }
    })();
  }, [router]);

  // one shared audio context (making a new one per beep adds lag)
  const beep = useCallback((kind: Kind) => {
    try {
      const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = (audioRef.current ??= new Ctx());
      if (ctx.state === "suspended") ctx.resume();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      const t = ctx.currentTime;
      const notes = kind === "ok" ? [659.25, 987.77] : kind === "already" ? [440, 1, 440] : [220, 160];
      notes.forEach((f, i) => osc.frequency.setValueAtTime(f, t + i * 0.08));
      gain.gain.setValueAtTime(0.22, t);
      if (kind === "already") gain.gain.setValueAtTime(0, t + 0.07).setValueAtTime(0.22, t + 0.16);
      gain.gain.exponentialRampToValueAtTime(0.01, t + 0.3);
      osc.start(t);
      osc.stop(t + 0.3);
    } catch {
      /* no audio */
    }
    navigator.vibrate?.(kind === "ok" ? 50 : [60, 50, 60]);
  }, []);

  const checkIn = useCallback(
    async (payload: { ticketToken: string } | { ticketNumber: string }) => {
      if (inFlightRef.current || !eventId) return false;
      inFlightRef.current = true;
      setChecking(true);
      let res: Result;
      try {
        const r = await fetch("/api/check-in", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...payload, eventId }),
          keepalive: true,
        });
        const data = await r.json();
        if (r.ok) res = { id: Date.now(), kind: "ok", title: "Checked in", person: data.attendee };
        else if (r.status === 409) res = { id: Date.now(), kind: "already", title: "Already checked in", person: data.attendee, note: data.message };
        else res = { id: Date.now(), kind: "error", title: data.error || "Check-in failed", person: data.attendee, note: data.message };
      } catch {
        res = { id: Date.now(), kind: "error", title: "Network error", note: "Check the connection and try again." };
      }
      // free the scanner right away — the next ticket can be read while this result is still showing
      inFlightRef.current = false;
      setChecking(false);
      beep(res.kind);
      setResult(res);
      setRecent((list) =>
        [{ at: Date.now(), kind: res.kind, name: fullName(res.person) || "Unknown ticket", note: res.kind === "ok" ? "Checked in" : res.title }, ...list].slice(0, 50)
      );
      if (hideTimer.current) clearTimeout(hideTimer.current);
      hideTimer.current = setTimeout(() => setResult(null), RESULT_MS);
      return res.kind === "ok";
    },
    [eventId, beep]
  );

  // camera: back camera, HD, scanning as often as the phone allows
  useEffect(() => {
    if (!ready || !eventId || !videoRef.current) return;
    let cancelled = false;
    const reader = new BrowserQRCodeReader(undefined, { delayBetweenScanAttempts: 30, delayBetweenScanSuccess: 150 });
    reader
      .decodeFromConstraints(
        {
          video: { facingMode: { ideal: "environment" }, width: { ideal: 1920 }, height: { ideal: 1080 }, frameRate: { ideal: 30 } },
          audio: false,
        },
        videoRef.current,
        (r) => {
          if (!r) return;
          const token = r.getText();
          const now = Date.now();
          if (inFlightRef.current) return;
          if (lastRef.current.token === token && now - lastRef.current.at < SAME_CODE_MS) return;
          lastRef.current = { token, at: now };
          checkIn({ ticketToken: token });
        }
      )
      .then((controls) => {
        if (cancelled) return controls.stop();
        controlsRef.current = controls;
        setCamState("on");
      })
      .catch((err: { name?: string; message?: string }) => {
        if (cancelled) return;
        setCamState("error");
        setCamError(
          err?.name === "NotAllowedError"
            ? "Camera access is blocked. Allow it in your browser settings, then reload."
            : err?.name === "NotFoundError"
              ? "No camera found on this device."
              : err?.message || "Couldn't start the camera."
        );
      });
    return () => {
      cancelled = true;
      controlsRef.current?.stop();
      controlsRef.current = null;
    };
  }, [ready, eventId, checkIn]);

  const switchEvent = (id: string) => {
    setCamState("starting");
    setCamError("");
    setEventId(id);
  };

  const submitCode = async (e: FormEvent) => {
    e.preventDefault();
    if (code.length < 6) return;
    const ok = await checkIn({ ticketNumber: code });
    if (ok) closeCodeEntry();
  };

  // focus inside the tap itself so phones actually open the keyboard
  const openCodeEntry = () => {
    codeInputRef.current?.focus();
    setCodeOpen(true);
  };
  const closeCodeEntry = () => {
    codeInputRef.current?.blur();
    setCodeOpen(false);
    setCode("");
  };

  const logout = async () => {
    controlsRef.current?.stop();
    await fetch("/api/organizer/logout", { method: "POST" }).catch(() => {});
    router.push("/organizer/login");
  };

  const checkedIn = recent.filter((r) => r.kind === "ok").length;

  if (!ready) {
    return (
      <div className="fixed inset-0 grid place-items-center bg-black lg:static lg:flex-1 lg:min-h-screen">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-white/20 border-t-white" />
      </div>
    );
  }

  if (events.length === 0) {
    return (
      <div className="fixed inset-0 grid place-items-center bg-black px-6 text-center lg:static lg:flex-1 lg:min-h-screen">
        <div>
          <p className="text-lg font-semibold text-white">No open events</p>
          <p className="mt-1 text-sm text-white/50">Create an event or reopen one to start checking people in.</p>
          <button onClick={logout} className="mt-6 text-sm font-semibold text-white/50">
            Log out
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 overflow-hidden bg-black text-white lg:relative lg:inset-auto lg:flex-1 lg:min-h-screen">
      {/* camera — fills the screen */}
      <video ref={videoRef} className="absolute inset-0 h-full w-full object-cover" playsInline muted />

      {/* viewfinder */}
      <div className="pointer-events-none absolute inset-0 grid place-items-center">
        <div
          className={`relative aspect-square w-[72vw] max-w-[360px] rounded-[32px] shadow-[0_0_0_9999px_rgba(0,0,0,0.55)] transition-transform duration-150 ${
            checking ? "scale-[0.97]" : ""
          }`}
        >
          {[
            "top-0 left-0 border-t-[3px] border-l-[3px] rounded-tl-[32px]",
            "top-0 right-0 border-t-[3px] border-r-[3px] rounded-tr-[32px]",
            "bottom-0 left-0 border-b-[3px] border-l-[3px] rounded-bl-[32px]",
            "bottom-0 right-0 border-b-[3px] border-r-[3px] rounded-br-[32px]",
          ].map((c) => (
            <span key={c} className={`absolute h-14 w-14 transition-colors ${checking ? "border-[#e11d48]" : "border-white"} ${c}`} />
          ))}
          {camState === "on" && !checking && (
            <span
              className="absolute inset-x-8 top-1/2 h-[2px] rounded-full"
              style={{ background: `linear-gradient(90deg, transparent, ${RED}, transparent)`, animation: "scanline 2.2s ease-in-out infinite" }}
            />
          )}
          {checking && (
            <span className="absolute inset-0 grid place-items-center">
              <span className="h-10 w-10 animate-spin rounded-full border-2 border-white/30 border-t-white" />
            </span>
          )}
        </div>
      </div>

      {/* top bar */}
      <div className="absolute inset-x-0 top-0 z-10 flex items-center gap-2 bg-gradient-to-b from-black/70 to-transparent p-3 pt-[max(12px,env(safe-area-inset-top))] pb-10">
        <Image src="/Image/logo-badge.png" alt="" width={36} height={36} unoptimized className="h-9 w-9 shrink-0 rounded-full bg-white" />
        <label className="relative min-w-0 flex-1">
          <span className="sr-only">Event</span>
          <select
            value={eventId}
            onChange={(e) => switchEvent(e.target.value)}
            className="w-full appearance-none truncate rounded-full border border-white/15 bg-black/40 py-2 pl-4 pr-9 text-sm font-semibold text-white outline-none backdrop-blur-md"
          >
            {events.map((ev) => (
              <option key={ev.id} value={ev.id} className="text-black">
                {ev.name}
                {ev.isActive ? " · live" : ""}
              </option>
            ))}
          </select>
          <svg className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-white/60" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="6 9 12 15 18 9" />
          </svg>
        </label>
      </div>

      {/* hint */}
      <div className="pointer-events-none absolute inset-x-0 top-[calc(50%+min(36vw,180px)+20px)] flex justify-center">
        <p className="rounded-full bg-black/40 px-4 py-1.5 text-sm font-medium text-white/80 backdrop-blur">
          {camState === "starting" ? "Starting camera…" : camState === "error" ? "Camera unavailable" : checking ? "Checking…" : "Point at the ticket QR"}
        </p>
      </div>

      {/* floating buttons */}
      <div className="absolute inset-x-0 bottom-0 z-10 flex items-end justify-between gap-3 p-4 pb-[max(16px,env(safe-area-inset-bottom))]">
        <button
          type="button"
          onClick={openCodeEntry}
          className="flex h-12 items-center gap-2 rounded-full border border-white/15 bg-black/50 px-4 font-mono text-sm font-semibold text-white backdrop-blur-md active:scale-95 transition"
        >
          <span className="text-white/50">#</span> Type code
        </button>
        <button
          type="button"
          onClick={() => setPanelOpen(true)}
          className="flex h-12 items-center gap-2.5 rounded-full bg-white pl-2 pr-4 text-sm font-semibold text-black shadow-lg active:scale-95 transition"
        >
          <span className="grid h-8 min-w-8 place-items-center rounded-full bg-emerald-500 px-2 text-sm font-bold tabular-nums text-white">{checkedIn}</span>
          checked in
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="18 15 12 9 6 15" />
          </svg>
        </button>
      </div>

      {/* camera error */}
      {camState === "error" && (
        <div className="absolute inset-0 grid place-items-center bg-black/85 px-8 text-center">
          <div>
            <p className="text-lg font-semibold">Camera unavailable</p>
            <p className="mt-2 text-sm text-white/60">{camError}</p>
            <div className="mt-5 flex justify-center gap-2">
              <button onClick={() => window.location.reload()} className="rounded-full border border-white/20 px-5 py-2.5 text-sm font-semibold">
                Reload
              </button>
              <button onClick={openCodeEntry} className="rounded-full px-5 py-2.5 text-sm font-semibold" style={{ background: RED }}>
                Type ticket number
              </button>
            </div>
          </div>
        </div>
      )}

      {/* result card — doesn't block the next scan */}
      {result && (
        <button
          key={result.id}
          type="button"
          onClick={() => setResult(null)}
          className="absolute inset-x-4 top-[max(70px,calc(env(safe-area-inset-top)+58px))] z-[60] mx-auto max-w-md animate-[popIn_.18s_ease-out] rounded-3xl p-5 text-left shadow-2xl"
          style={{ background: result.kind === "ok" ? "#065f46" : result.kind === "already" ? "#92400e" : "#991b1b" }}
        >
          <div className="flex items-center gap-4">
            <span
              className={`grid h-14 w-14 shrink-0 place-items-center rounded-full text-2xl font-bold ${
                result.kind === "ok" ? "bg-emerald-300 text-emerald-950" : result.kind === "already" ? "bg-amber-300 text-amber-950" : "bg-red-300 text-red-950"
              }`}
            >
              {result.kind === "ok" ? "✓" : result.kind === "already" ? "!" : "✕"}
            </span>
            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-white/70">{result.title}</p>
              <p className="mt-0.5 truncate text-2xl font-bold tracking-tight">
                {result.person ? (result.kind === "ok" ? `Welcome, ${result.person.firstName}` : fullName(result.person)) : "Not checked in"}
              </p>
              {result.person && (result.person.class || result.person.section) && (
                <p className="text-sm text-white/70">
                  {[result.person.class && `Class ${result.person.class}`, result.person.section && `Sec ${result.person.section}`].filter(Boolean).join(" · ")}
                </p>
              )}
              {result.note && result.kind !== "ok" && <p className="mt-1 text-sm text-white/70">{result.note}</p>}
            </div>
          </div>
          {/* time bar */}
          <span className="absolute inset-x-5 bottom-2 h-0.5 origin-left rounded-full bg-white/40" style={{ animation: `shrinkX ${RESULT_MS}ms linear both` }} />
        </button>
      )}

      {/* ticket-number entry — pinned to the top so the keyboard never covers it */}
      <div
        className={`absolute inset-0 z-40 bg-black/60 transition-opacity duration-200 ${codeOpen ? "opacity-100" : "pointer-events-none opacity-0"}`}
        onClick={closeCodeEntry}
      />
      <form
        onSubmit={submitCode}
        className={`absolute inset-x-0 top-0 z-50 border-b border-white/10 bg-[#141211] p-4 pt-[max(16px,env(safe-area-inset-top))] shadow-2xl transition-transform duration-250 ease-[cubic-bezier(.2,.9,.3,1)] ${
          codeOpen ? "translate-y-0" : "-translate-y-[110%]"
        }`}
      >
        <div className="mb-3 flex items-center justify-between">
          <p className="text-sm font-semibold">Type the code under the QR</p>
          <button type="button" onClick={closeCodeEntry} className="text-sm font-semibold text-white/50">
            Cancel
          </button>
        </div>
        <div className="flex gap-2">
          <div className="flex min-w-0 flex-1 items-center rounded-2xl border border-white/15 bg-white/[0.06] focus-within:border-white/40">
            <span className="pl-4 font-mono text-lg text-white/40">#</span>
            <input
              ref={codeInputRef}
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase().replace(/[^0-9A-Z]/g, "").slice(0, 8))}
              placeholder="CF26A3A6"
              autoCapitalize="characters"
              autoComplete="off"
              autoCorrect="off"
              spellCheck={false}
              enterKeyHint="go"
              tabIndex={codeOpen ? 0 : -1}
              className="w-full min-w-0 bg-transparent py-3.5 pl-1.5 pr-3 font-mono text-lg tracking-[0.18em] text-white placeholder:text-white/20 outline-none"
            />
          </div>
          <button type="submit" disabled={code.length < 6 || checking} className="shrink-0 rounded-2xl px-5 font-semibold text-white transition disabled:opacity-30" style={{ background: RED }}>
            Check in
          </button>
        </div>
      </form>

      {/* bottom sheet (phone) / side drawer (desktop) */}
      <div
        className={`absolute inset-0 z-30 bg-black/50 transition-opacity duration-200 ${panelOpen ? "opacity-100" : "pointer-events-none opacity-0"}`}
        onClick={() => setPanelOpen(false)}
      />
      <aside
        className={`absolute inset-x-0 bottom-0 z-40 max-h-[80vh] overflow-y-auto rounded-t-[28px] border-t border-white/10 bg-[#141211] p-5 pb-[max(20px,env(safe-area-inset-bottom))] transition-transform duration-300 ease-[cubic-bezier(.2,.9,.3,1)] lg:inset-y-0 lg:left-auto lg:right-0 lg:max-h-none lg:w-[380px] lg:rounded-none lg:rounded-l-[28px] lg:border-l lg:border-t-0 ${
          panelOpen ? "translate-y-0 lg:translate-x-0" : "translate-y-full lg:translate-y-0 lg:translate-x-full"
        }`}
      >
        <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-white/20 lg:hidden" />
        <div className="flex items-center justify-between">
          <p className="text-lg font-semibold">Recent scans</p>
          <button
            type="button"
            onClick={() => setPanelOpen(false)}
            aria-label="Close"
            className="grid h-10 w-10 place-items-center rounded-full bg-white/10 text-white/80 active:scale-95"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        <div className="mt-3">
          {recent.length === 0 ? (
            <p className="py-6 text-center text-sm text-white/30">Scans from this session show up here</p>
          ) : (
            <ul className="divide-y divide-white/[0.06]">
              {recent.map((r) => (
                <li key={r.at} className="flex items-center gap-3 py-2.5">
                  <span
                    className={`grid h-7 w-7 shrink-0 place-items-center rounded-full text-xs font-bold ${
                      r.kind === "ok" ? "bg-emerald-500/15 text-emerald-400" : r.kind === "already" ? "bg-amber-500/15 text-amber-400" : "bg-red-500/15 text-red-400"
                    }`}
                  >
                    {r.kind === "ok" ? "✓" : r.kind === "already" ? "!" : "✕"}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{r.name}</p>
                    <p className="truncate text-xs text-white/40">{r.note}</p>
                  </div>
                  <span className="text-xs tabular-nums text-white/30">{new Date(r.at).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <button type="button" onClick={logout} className="mt-6 w-full rounded-2xl border border-white/10 py-3 text-sm font-semibold text-white/60 lg:hidden">
          Log out
        </button>
      </aside>
    </div>
  );
}

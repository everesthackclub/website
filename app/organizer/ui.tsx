"use client";

import Link from "next/link";
import { ReactNode } from "react";

// shared bits for the organizer pages so everything looks the same

export const btn = {
  primary:
    "inline-flex items-center justify-center gap-1.5 h-9 px-3.5 rounded-lg bg-[#1c1917] text-white text-sm font-semibold hover:bg-[#292524] disabled:opacity-50 transition-colors",
  brand:
    "inline-flex items-center justify-center gap-1.5 h-9 px-3.5 rounded-lg bg-[#ec3750] text-white text-sm font-semibold hover:bg-[#d92f47] disabled:opacity-50 transition-colors",
  secondary:
    "inline-flex items-center justify-center gap-1.5 h-9 px-3.5 rounded-lg bg-white border border-[#e7e5e4] text-[#1c1917] text-sm font-semibold hover:bg-[#f5f5f4] disabled:opacity-50 transition-colors",
  ghost:
    "inline-flex items-center justify-center gap-1.5 h-8 px-2.5 rounded-md text-[#57534e] text-sm font-medium hover:bg-[#f5f5f4] hover:text-[#1c1917] disabled:opacity-50 transition-colors",
  danger:
    "inline-flex items-center justify-center gap-1.5 h-8 px-2.5 rounded-md text-[#dc2626] text-sm font-medium hover:bg-red-50 disabled:opacity-50 transition-colors",
};

export function fmtDate(d?: string | Date | null, opts: Intl.DateTimeFormatOptions = { month: "short", day: "numeric", year: "numeric" }) {
  if (!d) return "—";
  const date = new Date(d);
  if (isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("en-US", opts);
}

export function pct(n: number, total: number) {
  return total > 0 ? Math.round((n / total) * 100) : 0;
}

export function Page({ children }: { children: ReactNode }) {
  return (
    <main className="flex-1 min-w-0 overflow-auto">
      <div className="max-w-6xl mx-auto px-8 py-8">{children}</div>
    </main>
  );
}

export function PageHeader({
  title,
  subtitle,
  actions,
  back,
  badges,
}: {
  title: ReactNode;
  subtitle?: ReactNode;
  actions?: ReactNode;
  back?: { href: string; label: string };
  badges?: ReactNode;
}) {
  return (
    <div className="mb-8">
      {back && (
        <Link href={back.href} className="inline-flex items-center gap-1 text-sm text-[#78716c] hover:text-[#1c1917] mb-3">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="15 18 9 12 15 6" />
          </svg>
          {back.label}
        </Link>
      )}
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div className="min-w-0">
          <div className="flex items-center gap-2.5 flex-wrap">
            <h1 className="text-2xl font-bold tracking-tight text-[#1c1917]">{title}</h1>
            {badges}
          </div>
          {subtitle && <p className="text-sm text-[#78716c] mt-1">{subtitle}</p>}
        </div>
        {actions && <div className="flex items-center gap-2 flex-wrap">{actions}</div>}
      </div>
    </div>
  );
}

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`bg-white rounded-xl border border-[#e7e5e4] ${className}`}>{children}</div>;
}

export function CardHeader({ title, action }: { title: ReactNode; action?: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3 px-5 h-14 border-b border-[#f0efed]">
      <h2 className="text-sm font-semibold text-[#1c1917]">{title}</h2>
      {action}
    </div>
  );
}

// one card, stats split by dividers — easier to scan than 4 separate boxes
export function StatRow({ items }: { items: { label: string; value: ReactNode; hint?: ReactNode }[] }) {
  return (
    <Card className="grid grid-cols-2 md:grid-cols-4 divide-x divide-[#f0efed] mb-6">
      {items.map((s) => (
        <div key={s.label} className="px-5 py-4">
          <p className="text-xs font-medium text-[#78716c]">{s.label}</p>
          <p className="text-2xl font-bold text-[#1c1917] mt-1 tabular-nums">{s.value}</p>
          {s.hint && <div className="text-xs text-[#a8a29e] mt-1">{s.hint}</div>}
        </div>
      ))}
    </Card>
  );
}

type Tone = "green" | "yellow" | "gray" | "red" | "blue";
const tones: Record<Tone, string> = {
  green: "bg-green-50 text-green-700 ring-green-600/15",
  yellow: "bg-amber-50 text-amber-700 ring-amber-600/20",
  gray: "bg-[#f5f5f4] text-[#57534e] ring-[#78716c]/15",
  red: "bg-red-50 text-red-700 ring-red-600/15",
  blue: "bg-indigo-50 text-indigo-700 ring-indigo-600/15",
};
const dots: Record<Tone, string> = {
  green: "bg-green-500",
  yellow: "bg-amber-500",
  gray: "bg-[#a8a29e]",
  red: "bg-red-500",
  blue: "bg-indigo-500",
};

export function Badge({ tone = "gray", children, dot = true }: { tone?: Tone; children: ReactNode; dot?: boolean }) {
  return (
    <span className={`inline-flex items-center gap-1.5 h-6 px-2 rounded-md text-xs font-medium ring-1 ring-inset whitespace-nowrap ${tones[tone]}`}>
      {dot && <span className={`w-1.5 h-1.5 rounded-full ${dots[tone]}`} />}
      {children}
    </span>
  );
}

export function EventStatus({ e }: { e: { isActive: boolean; isCompleted: boolean } }) {
  if (e.isCompleted) return <Badge tone="gray">Completed</Badge>;
  if (e.isActive) return <Badge tone="green">Live</Badge>;
  return <Badge tone="gray" dot={false}>Inactive</Badge>;
}

export function FormStatus({ e }: { e: { isFormOpen: boolean; isCompleted: boolean } }) {
  if (e.isCompleted) return null;
  return e.isFormOpen ? <Badge tone="blue">RSVP open</Badge> : <Badge tone="yellow">RSVP closed</Badge>;
}

export function Progress({ value, total, showLabel = true }: { value: number; total: number; showLabel?: boolean }) {
  const p = pct(value, total);
  return (
    <div className="flex items-center gap-2.5 min-w-[120px]">
      <div className="flex-1 h-1.5 bg-[#f0efed] rounded-full overflow-hidden">
        <div className="h-full bg-[#1c1917] rounded-full transition-all duration-500" style={{ width: `${p}%` }} />
      </div>
      {showLabel && <span className="text-xs font-medium text-[#57534e] tabular-nums w-9 text-right">{p}%</span>}
    </div>
  );
}

export function Th({ children, className = "" }: { children?: ReactNode; className?: string }) {
  return (
    <th className={`px-5 h-10 text-left text-xs font-medium text-[#78716c] bg-[#fafaf9] border-b border-[#f0efed] whitespace-nowrap ${className}`}>
      {children}
    </th>
  );
}

export function Td({ children, className = "" }: { children?: ReactNode; className?: string }) {
  return <td className={`px-5 py-3 text-sm text-[#1c1917] border-b border-[#f5f5f4] ${className}`}>{children}</td>;
}

export function Empty({ title, text, action }: { title: string; text?: string; action?: ReactNode }) {
  return (
    <div className="py-14 px-6 text-center">
      <p className="text-sm font-semibold text-[#1c1917]">{title}</p>
      {text && <p className="text-sm text-[#78716c] mt-1">{text}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function Loader({ label = "Loading…" }: { label?: string }) {
  return (
    <main className="flex-1 flex items-center justify-center min-h-[60vh]">
      <div className="flex items-center gap-3 text-sm text-[#78716c]">
        <span className="w-4 h-4 border-2 border-[#d6d3d1] border-t-[#1c1917] rounded-full animate-spin" />
        {label}
      </div>
    </main>
  );
}

export function SearchInput({ value, onChange, placeholder }: { value: string; onChange: (v: string) => void; placeholder: string }) {
  return (
    <div className="relative">
      <svg className="absolute left-3 top-1/2 -translate-y-1/2 text-[#a8a29e]" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="11" cy="11" r="8" />
        <line x1="21" y1="21" x2="16.65" y2="16.65" />
      </svg>
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="h-9 w-64 pl-8 pr-3 rounded-lg border border-[#e7e5e4] bg-white text-sm text-[#1c1917] placeholder:text-[#a8a29e] focus:outline-none focus:ring-2 focus:ring-[#1c1917]/10 focus:border-[#a8a29e]"
      />
    </div>
  );
}

/* ---------- forms ---------- */

export const inputCls =
  "w-full h-10 px-3 rounded-lg border border-[#e7e5e4] bg-white text-sm text-[#1c1917] placeholder:text-[#a8a29e] focus:outline-none focus:ring-2 focus:ring-[#1c1917]/10 focus:border-[#a8a29e] transition";

export function Field({ label, hint, children, required }: { label: string; hint?: string; children: ReactNode; required?: boolean }) {
  return (
    <label className="block">
      <span className="block text-sm font-medium text-[#1c1917] mb-1.5">
        {label}
        {required && <span className="text-[#ec3750] ml-0.5">*</span>}
      </span>
      {children}
      {hint && <span className="block text-xs text-[#78716c] mt-1.5">{hint}</span>}
    </label>
  );
}

export function ErrorNote({ children }: { children: ReactNode }) {
  if (!children) return null;
  return <div className="rounded-lg bg-red-50 border border-red-100 px-3 py-2.5 text-sm text-red-700">{children}</div>;
}

/* ---------- modal ---------- */

export function Modal({ open, onClose, title, children, width = "max-w-md" }: { open: boolean; onClose: () => void; title: string; children: ReactNode; width?: string }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onKeyDown={(e) => e.key === "Escape" && onClose()}>
      <div className="absolute inset-0 bg-[#1c1917]/30 backdrop-blur-[2px] animate-[fadeIn_.15s_ease-out]" onClick={onClose} />
      <div className={`relative w-full ${width} bg-white rounded-2xl shadow-2xl shadow-black/10 border border-[#e7e5e4] animate-[popIn_.18s_ease-out]`}>
        <div className="flex items-center justify-between px-5 h-14 border-b border-[#f0efed]">
          <h3 className="text-base font-semibold text-[#1c1917]">{title}</h3>
          <button onClick={onClose} className="w-8 h-8 -mr-2 rounded-md text-[#a8a29e] hover:bg-[#f5f5f4] hover:text-[#1c1917] flex items-center justify-center" aria-label="Close">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></svg>
          </button>
        </div>
        <div className="p-5">{children}</div>
      </div>
    </div>
  );
}

/* ---------- toast ---------- */

export function Toast({ msg, tone = "dark" }: { msg: string | null; tone?: "dark" | "red" }) {
  if (!msg) return null;
  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[60] animate-[popIn_.18s_ease-out]">
      <div className={`px-4 py-2.5 rounded-xl text-sm font-medium shadow-lg ${tone === "red" ? "bg-red-600 text-white" : "bg-[#1c1917] text-white"}`}>{msg}</div>
    </div>
  );
}

/* ---------- tiny charts (no library needed) ---------- */

// vertical bars, e.g. RSVPs per day
export function BarChart({ data, height = 120, empty = "No data yet" }: { data: { label: string; value: number; sub?: number }[]; height?: number; empty?: string }) {
  if (data.length === 0) return <p className="text-sm text-[#a8a29e] py-8 text-center">{empty}</p>;
  const max = Math.max(1, ...data.map((d) => d.value));
  return (
    <div>
      <div className="flex items-end gap-1.5" style={{ height }}>
        {data.map((d) => (
          <div key={d.label} className="group relative flex-1 h-full flex flex-col justify-end min-w-[6px]">
            <div className="absolute -top-7 left-1/2 -translate-x-1/2 px-1.5 py-0.5 rounded bg-[#1c1917] text-white text-[11px] font-medium whitespace-nowrap opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity tabular-nums">
              {d.value}{d.sub !== undefined ? ` · ${d.sub} came` : ""}
            </div>
            <div className="relative w-full rounded-t-[4px] bg-[#e7e5e4] group-hover:bg-[#d6d3d1] transition-colors" style={{ height: `${(d.value / max) * 100}%`, minHeight: d.value ? 3 : 0 }}>
              {d.sub !== undefined && (
                <div className="absolute bottom-0 inset-x-0 rounded-t-[4px] bg-[#ec3750]" style={{ height: `${d.value ? (d.sub / d.value) * 100 : 0}%` }} />
              )}
            </div>
          </div>
        ))}
      </div>
      <div className="flex gap-1.5 mt-2">
        {data.map((d, i) => (
          <span key={d.label} className="flex-1 text-[10px] text-[#a8a29e] text-center truncate min-w-[6px]">
            {data.length <= 10 || i % Math.ceil(data.length / 8) === 0 ? d.label : ""}
          </span>
        ))}
      </div>
    </div>
  );
}

// horizontal bars, e.g. RSVPs by class
export function HBars({ data }: { data: { label: string; value: number }[] }) {
  const max = Math.max(1, ...data.map((d) => d.value));
  return (
    <div className="space-y-2">
      {data.map((d) => (
        <div key={d.label} className="flex items-center gap-3 text-sm">
          <span className="w-16 shrink-0 text-[#57534e] truncate">{d.label}</span>
          <div className="flex-1 h-5 bg-[#fafaf9] rounded">
            <div className="h-full bg-[#1c1917]/80 rounded" style={{ width: `${(d.value / max) * 100}%` }} />
          </div>
          <span className="w-6 text-right tabular-nums text-[#1c1917] font-medium">{d.value}</span>
        </div>
      ))}
    </div>
  );
}

/* ---------- csv ---------- */

export function downloadCsv(filename: string, rows: (string | number | boolean | null | undefined)[][]) {
  const esc = (v: unknown) => {
    const s = v == null ? "" : String(v);
    // guard against spreadsheet formula injection
    const safe = /^[=+\-@]/.test(s) ? `'${s}` : s;
    return /[",\n]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
  };
  const csv = rows.map((r) => r.map(esc).join(",")).join("\n");
  const url = URL.createObjectURL(new Blob(["﻿" + csv], { type: "text/csv;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function slug(s: string) {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "export";
}

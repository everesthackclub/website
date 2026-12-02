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
          {s.hint && <p className="text-xs text-[#a8a29e] mt-0.5">{s.hint}</p>}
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

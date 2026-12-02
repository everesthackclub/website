"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

interface LiveEvent {
  id: string;
  name: string;
  isFormOpen: boolean;
}

const icon = (paths: React.ReactNode) => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    {paths}
  </svg>
);

const navItems = [
  {
    href: "/organizer/dashboard",
    label: "Overview",
    icon: icon(<><rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" /><rect x="3" y="14" width="7" height="7" rx="1" /><rect x="14" y="14" width="7" height="7" rx="1" /></>),
  },
  {
    href: "/organizer/events",
    label: "Events",
    icon: icon(<><rect x="3" y="4" width="18" height="18" rx="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" /></>),
  },
  {
    href: "/organizer/hackers",
    label: "Hackers",
    icon: icon(<><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M23 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" /></>),
  },
  {
    href: "/organizer/scan",
    label: "Scanner",
    icon: icon(<><path d="M3 7V5a2 2 0 0 1 2-2h2" /><path d="M17 3h2a2 2 0 0 1 2 2v2" /><path d="M21 17v2a2 2 0 0 1-2 2h-2" /><path d="M7 21H5a2 2 0 0 1-2-2v-2" /><line x1="7" y1="12" x2="17" y2="12" /></>),
  },
];

export default function OrganizerSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const [live, setLive] = useState<LiveEvent | null>(null);

  useEffect(() => {
    fetch("/api/organizer/events")
      .then((r) => r.json())
      .then((data) => {
        const active = (data.events as (LiveEvent & { isActive: boolean; isCompleted: boolean })[] | undefined)?.find(
          (e) => e.isActive && !e.isCompleted
        );
        setLive(active ? { id: active.id, name: active.name, isFormOpen: active.isFormOpen } : null);
      })
      .catch(() => {});
  }, [pathname]);

  const handleLogout = async () => {
    await fetch("/api/organizer/logout", { method: "POST" }).catch(() => {});
    router.push("/organizer/login");
  };

  const isActive = (path: string) => (path === "/organizer/events" ? pathname.startsWith(path) : pathname === path);

  return (
    <aside className="flex flex-col w-60 shrink-0 bg-white border-r border-[#e7e5e4] h-screen sticky top-0">
      <div className="flex items-center gap-2.5 h-16 px-5 border-b border-[#f0efed]">
        <div className="w-8 h-8 bg-[#ec3750] rounded-lg flex items-center justify-center">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="white">
            <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />
          </svg>
        </div>
        <div className="leading-tight">
          <p className="text-sm font-bold text-[#1c1917]">Everest Hack Club</p>
          <p className="text-xs text-[#78716c]">Organizer</p>
        </div>
      </div>

      <nav className="flex-1 p-3 space-y-0.5">
        {navItems.map((item) => {
          const active = isActive(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-2.5 h-9 px-3 rounded-lg text-sm transition-colors ${
                active ? "bg-[#f5f5f4] text-[#1c1917] font-semibold" : "text-[#57534e] hover:bg-[#fafaf9] hover:text-[#1c1917]"
              }`}
            >
              <span className={active ? "text-[#ec3750]" : "text-[#a8a29e]"}>{item.icon}</span>
              {item.label}
            </Link>
          );
        })}
      </nav>

      {live && (
        <Link
          href={`/organizer/events/${live.id}`}
          className="mx-3 mb-3 p-3 rounded-lg border border-[#e7e5e4] hover:border-[#d6d3d1] transition-colors"
        >
          <div className="flex items-center gap-1.5 text-xs font-medium text-green-700">
            <span className="w-1.5 h-1.5 rounded-full bg-green-500" />
            Live now
          </div>
          <p className="text-sm font-semibold text-[#1c1917] truncate mt-1">{live.name}</p>
          <p className="text-xs text-[#78716c] mt-0.5">RSVP {live.isFormOpen ? "open" : "closed"}</p>
        </Link>
      )}

      <div className="p-3 border-t border-[#f0efed]">
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-2.5 h-9 px-3 rounded-lg text-sm text-[#78716c] hover:bg-[#fafaf9] hover:text-[#1c1917] transition-colors"
        >
          {icon(<><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" /><polyline points="16 17 21 12 16 7" /><line x1="21" y1="12" x2="9" y2="12" /></>)}
          Log out
        </button>
      </div>
    </aside>
  );
}

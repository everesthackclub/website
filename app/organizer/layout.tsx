"use client";

import { ReactNode, Suspense, useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import OrganizerSidebar from "@/app/components/OrganizerSidebar";
import { Loader } from "./ui";

const MOBILE_MAX = 1024; // below this = phone/tablet → scanner only

function useIsMobile() {
  const [isMobile, setIsMobile] = useState<boolean | null>(null);
  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < MOBILE_MAX);
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);
  return isMobile;
}

export default function OrganizerLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const isMobile = useIsMobile();
  const onScanner = pathname === "/organizer/scan";
  const onLogin = pathname === "/organizer/login";

  // phones only get the scanner, everything else bounces there
  useEffect(() => {
    if (isMobile && !onScanner && !onLogin) router.replace("/organizer/scan");
  }, [isMobile, onScanner, onLogin, router]);

  if (onLogin) {
    return <div className="min-h-screen bg-[#fafaf9]">{children}</div>;
  }

  if (isMobile === null) return <div className="min-h-screen bg-[#fafaf9]" />;

  // the phone scanner is fullscreen and has its own log out button
  if (isMobile && onScanner) return <>{children}</>;

  if (isMobile) {
    const logout = async () => {
      await fetch("/api/organizer/logout", { method: "POST" }).catch(() => {});
      router.push("/organizer/login");
    };
    return (
      <div className="h-dvh flex flex-col bg-[#fafaf9]">
        <header className="flex items-center justify-between h-14 px-4 bg-white border-b border-[#e7e5e4] shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 bg-[#ec3750] rounded-md flex items-center justify-center">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="white">
                <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />
              </svg>
            </div>
            <span className="text-sm font-bold text-[#1c1917]">Check-in scanner</span>
          </div>
          <button onClick={logout} className="text-sm font-medium text-[#78716c] hover:text-[#1c1917] px-2 py-1">
            Log out
          </button>
        </header>
        {onScanner ? <div className="flex-1 flex flex-col min-h-0">{children}</div> : <Loader label="Opening scanner…" />}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#fafaf9] flex">
      <OrganizerSidebar />
      <Suspense fallback={<Loader />}>{children}</Suspense>
    </div>
  );
}

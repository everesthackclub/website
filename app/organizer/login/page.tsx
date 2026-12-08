"use client";

import { useState, FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Field, ErrorNote, inputCls } from "../ui";

export default function OrganizerLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setIsSubmitting(true);
    try {
      const res = await fetch("/api/organizer/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(res.status === 401 ? "Wrong email or password." : data.error || "Login failed");
        setIsSubmitting(false);
        return;
      }
      // phones go straight to the scanner (the layout enforces this too)
      router.push(window.innerWidth < 1024 ? "/organizer/scan" : "/organizer/dashboard");
    } catch {
      setError("Network error — try again.");
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-dvh grid lg:grid-cols-2">
      {/* brand side */}
      <div className="hidden lg:flex relative overflow-hidden bg-[#1c1917] text-white p-12 flex-col justify-between">
        <div
          className="absolute inset-0 opacity-[0.07]"
          style={{ backgroundImage: "radial-gradient(circle at 1px 1px, white 1px, transparent 0)", backgroundSize: "22px 22px" }}
        />
        <div className="absolute -bottom-40 -right-40 w-[520px] h-[520px] rounded-full bg-[#ec3750] opacity-20 blur-3xl" />
        <div className="relative flex items-center gap-3">
          <div className="w-9 h-9 bg-[#ec3750] rounded-lg flex items-center justify-center">
            <svg width="17" height="17" viewBox="0 0 24 24" fill="white"><path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" /></svg>
          </div>
          <span className="font-bold">Everest Hack Club</span>
        </div>
        <div className="relative">
          <p className="text-4xl font-bold leading-tight tracking-tight max-w-md">Run your hack nights without the spreadsheet chaos.</p>
          <ul className="mt-8 space-y-3 text-sm text-white/70">
            {["Share an RSVP link or QR code in seconds", "Scan tickets at the door from any phone", "See who showed up, live"].map((t) => (
              <li key={t} className="flex items-center gap-2.5">
                <span className="w-5 h-5 rounded-full bg-white/10 flex items-center justify-center">
                  <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12" /></svg>
                </span>
                {t}
              </li>
            ))}
          </ul>
        </div>
        <p className="relative text-xs text-white/40">Organizer access only</p>
      </div>

      {/* form side */}
      <div className="flex items-center justify-center p-6 bg-[#fafaf9]">
        <div className="w-full max-w-sm">
          <div className="lg:hidden flex items-center gap-2.5 mb-8">
            <div className="w-8 h-8 bg-[#ec3750] rounded-lg flex items-center justify-center">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="white"><path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" /></svg>
            </div>
            <span className="font-bold text-[#1c1917]">Everest Hack Club</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-[#1c1917]">Organizer sign in</h1>
          <p className="text-sm text-[#78716c] mt-1 mb-8">Manage events, RSVPs and check-ins.</p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <Field label="Email">
              <input type="email" className={inputCls} value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="email" autoFocus placeholder="you@school.edu" />
            </Field>
            <Field label="Password">
              <div className="relative">
                <input
                  type={show ? "text" : "password"}
                  className={`${inputCls} pr-14`}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  autoComplete="current-password"
                />
                <button type="button" onClick={() => setShow((s) => !s)} className="absolute right-2 top-1/2 -translate-y-1/2 px-2 h-7 text-xs font-medium text-[#78716c] hover:text-[#1c1917]">
                  {show ? "Hide" : "Show"}
                </button>
              </div>
            </Field>
            <ErrorNote>{error}</ErrorNote>
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full h-10 rounded-lg bg-[#1c1917] text-white text-sm font-semibold hover:bg-[#292524] disabled:opacity-50 transition-colors"
            >
              {isSubmitting ? "Signing in…" : "Sign in"}
            </button>
          </form>

          <Link href="/" className="block text-center text-sm text-[#78716c] hover:text-[#1c1917] mt-8">
            ← Back to site
          </Link>
        </div>
      </div>
    </div>
  );
}

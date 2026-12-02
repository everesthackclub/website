"use client";

import { useState } from "react";

export function rsvpUrl(eventId: string) {
  if (typeof window === "undefined") return `/events/${eventId}/rsvp`;
  return `${window.location.origin}/events/${eventId}/rsvp`;
}

export default function CopyRsvpLink({ eventId, variant = "button" }: { eventId: string; variant?: "button" | "icon" }) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    const url = rsvpUrl(eventId);
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      // fallback for http / older browsers
      const ta = document.createElement("textarea");
      ta.value = url;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const icon = copied ? (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="20 6 9 17 4 12" />
    </svg>
  ) : (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
      <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
    </svg>
  );

  if (variant === "icon") {
    return (
      <button
        type="button"
        onClick={copy}
        title={copied ? "Copied!" : "Copy RSVP link"}
        className={`inline-flex items-center justify-center w-8 h-8 rounded-md transition-colors ${
          copied ? "text-green-600 bg-green-50" : "text-[#78716c] hover:bg-[#f5f5f4] hover:text-[#1c1917]"
        }`}
      >
        {icon}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={copy}
      className={`inline-flex items-center justify-center gap-1.5 h-9 px-3.5 rounded-lg border text-sm font-semibold transition-colors ${
        copied ? "bg-green-50 border-green-200 text-green-700" : "bg-white border-[#e7e5e4] text-[#1c1917] hover:bg-[#f5f5f4]"
      }`}
    >
      {icon}
      {copied ? "Copied!" : "Copy RSVP link"}
    </button>
  );
}

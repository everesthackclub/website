"use client";

import { ReactNode, useRef, useState } from "react";
import Image from "next/image";
import DraggableSticker from "./DraggableSticker";

type Phase = "sealed" | "tearing" | "open";

// zig-zag tear line, as clip-path polygons for the two halves of the wrapper
const TEAR_Y = 30; // % from the top
const TEETH = 28;
const zig = Array.from({ length: TEETH + 1 }, (_, i) => `${(i / TEETH) * 100}% ${TEAR_Y + (i % 2 ? 2.2 : -2.2)}%`);
const topClip = `polygon(0% 0%, 100% 0%, ${[...zig].reverse().join(", ")})`;
const bottomClip = `polygon(${zig.join(", ")}, 100% 100%, 0% 100%)`;

const CONFETTI_COLORS = ["#e11d48", "#5e6fe5", "#65c3b5", "#f59e0b", "#c026d3", "#ffffff"];
const confetti = Array.from({ length: 36 }, (_, i) => {
  const angle = (i / 36) * Math.PI * 2 + (i % 3) * 0.3;
  const dist = 180 + ((i * 53) % 160);
  return {
    dx: `${Math.round(Math.cos(angle) * dist)}px`,
    dy: `${Math.round(Math.sin(angle) * dist * 0.75 - 40)}px`,
    r: `${(i * 97) % 720 - 360}deg`,
    color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
    w: 6 + (i % 4) * 2,
    h: i % 2 ? 6 : 14,
    delay: `${(i % 6) * 25}ms`,
  };
});

/** Wraps the ticket: tear-to-open reveal the first time, then a 3D tilt with holographic glare. */
export default function TicketStage({
  children,
  storageKey,
  eventName,
}: {
  children: ReactNode;
  storageKey: string;
  eventName: string;
}) {
  // already opened this ticket in this browser? skip the wrapper (only mounts client-side, after the ticket loads)
  const [phase, setPhase] = useState<Phase>(() =>
    typeof window !== "undefined" && localStorage.getItem(storageKey) ? "open" : "sealed"
  );
  const tiltRef = useRef<HTMLDivElement>(null);

  const tear = () => {
    if (phase !== "sealed") return;
    setPhase("tearing");
    navigator.vibrate?.(30);
    setTimeout(() => {
      setPhase("open");
      localStorage.setItem(storageKey, "1");
    }, 1100);
  };

  const onMove = (e: React.PointerEvent) => {
    const el = tiltRef.current;
    if (!el || phase !== "open") return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const y = (e.clientY - r.top) / r.height;
    el.style.transition = "transform 80ms linear";
    el.style.transform = `perspective(1100px) rotateX(${(0.5 - y) * 14}deg) rotateY(${(x - 0.5) * 18}deg) scale(1.02)`;
    el.style.setProperty("--mx", `${x * 100}%`);
    el.style.setProperty("--my", `${y * 100}%`);
    el.style.setProperty("--glare", "1");
  };

  const onLeave = () => {
    const el = tiltRef.current;
    if (!el) return;
    el.style.transition = "transform 600ms cubic-bezier(.2,.9,.3,1.2)";
    el.style.transform = "";
    el.style.setProperty("--glare", "0");
  };

  const sealed = phase !== "open";

  return (
    <div className="relative">
      {/* the ticket */}
      <div className={sealed ? "" : "animate-[ticketFloat_6s_ease-in-out_infinite]"}>
        <div
          className={
            phase === "sealed"
              ? "opacity-0"
              : phase === "tearing"
                ? "animate-[ticketReveal_.9s_cubic-bezier(.2,.9,.3,1.2)_.25s_both]"
                : ""
          }
        >
          <div
            ref={tiltRef}
            onPointerMove={onMove}
            onPointerLeave={onLeave}
            className="relative will-change-transform"
            style={{ transformStyle: "preserve-3d" }}
          >
            {children}
            {/* moving glare */}
            <div
              className="pointer-events-none absolute inset-0 rounded-[28px] transition-opacity duration-300"
              style={{
                opacity: "var(--glare, 0)",
                background: "radial-gradient(circle at var(--mx, 50%) var(--my, 50%), rgba(255,255,255,.28), transparent 45%)",
              }}
            />
          </div>
        </div>
      </div>

      {/* stickers pop on once it's open */}
      {phase === "open" && (
        <div className="absolute -bottom-10 -right-4 z-20 sm:-right-10 animate-[popIn_.4s_ease-out_both]">
          <DraggableSticker src="/stickers/classic/orpheus-boba.png" alt="" width={90} className="rotate-12" />
        </div>
      )}

      {/* confetti burst */}
      {phase === "tearing" && (
        <div className="pointer-events-none absolute left-1/2 top-[30%] z-40">
          {confetti.map((c, i) => (
            <span
              key={i}
              className="absolute left-0 top-0 rounded-[2px]"
              style={
                {
                  width: c.w,
                  height: c.h,
                  background: c.color,
                  "--dx": c.dx,
                  "--dy": c.dy,
                  "--r": c.r,
                  animation: `confetti 1s cubic-bezier(.15,.7,.3,1) ${c.delay} both`,
                } as React.CSSProperties
              }
            />
          ))}
        </div>
      )}

      {/* sealed wrapper — tap to tear */}
      {sealed && (
        <button
          type="button"
          onClick={tear}
          aria-label="Tear open your ticket"
          className={`absolute inset-0 z-30 cursor-pointer text-left ${phase === "sealed" ? "animate-[tearHint_2.4s_ease-in-out_1s_infinite]" : ""}`}
        >
          {[
            { clip: topClip, anim: "tearTop .8s cubic-bezier(.5,0,.6,1) both", top: true },
            { clip: bottomClip, anim: "tearBottom .9s cubic-bezier(.5,0,.6,1) .05s both", top: false },
          ].map((half) => (
            <div
              key={String(half.top)}
              className="absolute inset-0 overflow-hidden rounded-[28px] border-4 border-[#473b47] bg-[#fff7ed] shadow-[12px_12px_0_0_#473b47]"
              style={{ clipPath: half.clip, animation: phase === "tearing" ? half.anim : undefined }}
            >
              {/* paper pattern */}
              <div
                className="absolute inset-0 opacity-[0.12]"
                style={{ backgroundImage: "repeating-linear-gradient(-45deg, #e11d48 0 14px, transparent 14px 28px)" }}
              />
              <div className="holo-strip absolute inset-x-0 top-0 h-2" />

              {half.top ? (
                <div className="absolute inset-x-0 top-0 flex h-[30%] items-center justify-between px-7 sm:px-10">
                  <p className="font-mono text-xs uppercase tracking-[0.3em] text-[#473b47]/70">everest hack club</p>
                  <p className="rounded-md border-2 border-[#473b47]/40 px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.2em] text-[#473b47]/70">
                    sealed
                  </p>
                </div>
              ) : (
                <div className="absolute inset-x-0 bottom-0 top-[32%] flex flex-col items-center justify-center gap-4 px-6 text-center">
                  <span className="grid place-items-center rounded-full bg-white p-1.5 border-4 border-[#473b47] shadow-[4px_4px_0_0_#473b47]">
                    <Image src="/Image/logo-badge.png" alt="" width={110} height={110} unoptimized className="h-24 w-24 sm:h-28 sm:w-28" />
                  </span>
                  <p className="font-mono text-[11px] uppercase tracking-[0.3em] text-[#473b47]/60">your ticket to</p>
                  <p className="text-3xl sm:text-5xl font-black leading-none tracking-tight text-[#473b47]">{eventName}</p>
                  <span className="mt-2 inline-flex items-center gap-2 rounded-full bg-[#e11d48] px-5 py-2.5 text-base sm:text-lg font-black text-white shadow-[4px_4px_0_0_#473b47]">
                    ✂ tap to tear open
                  </span>
                </div>
              )}
            </div>
          ))}

          {/* dashed tear line + travelling scissors */}
          {phase === "sealed" && (
            <div className="pointer-events-none absolute inset-x-4" style={{ top: `${TEAR_Y}%` }}>
              <div className="border-t-[3px] border-dashed border-[#473b47]/50" />
              <span className="absolute -top-[17px] text-2xl animate-[scissors_3s_ease-in-out_infinite]">✂️</span>
            </div>
          )}
        </button>
      )}

      {phase === "open" && (
        <div className="mt-6 text-center">
          <button
            type="button"
            onClick={() => {
              localStorage.removeItem(storageKey);
              setPhase("sealed");
            }}
            className="text-sm font-bold text-[#473b47]/50 hover:text-[#473b47] transition-colors"
          >
            ↺ open it again
          </button>
        </div>
      )}
    </div>
  );
}

"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { highlight } from "./highlight";

/* ── reading progress bar ───────────────────────────────────── */

export function ReadingProgress() {
  const [pct, setPct] = useState(0);
  useEffect(() => {
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setPct(max > 0 ? Math.min(100, (window.scrollY / max) * 100) : 0);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <div className="fixed inset-x-0 top-0 z-50 h-2 bg-[#473b47]/10" aria-hidden>
      <div className="holo-strip relative h-full transition-[width] duration-150" style={{ width: `${pct}%` }}>
        <span className="absolute -right-3 -top-2.5 text-xl leading-none">🦕</span>
      </div>
    </div>
  );
}

/* ── copy button for terminal commands ──────────────────────── */

export function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          setCopied(true);
          setTimeout(() => setCopied(false), 1500);
        } catch {
          /* clipboard blocked, nothing to do */
        }
      }}
      className="rounded-md border-2 border-[#473b47] bg-white px-2 py-0.5 text-xs font-black text-[#473b47] transition hover:bg-[#ffd166] active:translate-y-px"
    >
      {copied ? "copied! ✓" : "copy"}
    </button>
  );
}

/* ── confetti burst ─────────────────────────────────────────── */

const CONFETTI_COLORS = ["#e11d48", "#5e6fe5", "#65c3b5", "#ffd166", "#c026d3", "#f59e0b"];

function Confetti({ burst }: { burst: number }) {
  if (!burst) return null;
  return (
    <div key={burst} className="pointer-events-none absolute left-1/2 top-1/2 z-20" aria-hidden>
      {Array.from({ length: 44 }, (_, i) => {
        const angle = (i / 44) * Math.PI * 2;
        const dist = 140 + ((i * 37) % 120);
        return (
          <span
            key={i}
            className="absolute block h-3 w-2 rounded-sm"
            style={
              {
                background: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
                "--dx": `${Math.cos(angle) * dist}px`,
                "--dy": `${Math.sin(angle) * dist}px`,
                "--r": `${(i * 53) % 720}deg`,
                animation: `confetti 1.1s cubic-bezier(.2,.7,.3,1) forwards`,
              } as React.CSSProperties
            }
          />
        );
      })}
    </div>
  );
}

/* ── setup checklist: saved in the browser, confetti when done ── */

const CHECK_KEY = "ehc-guide-setup-checklist";

export function SetupChecklist({ items }: { items: string[] }) {
  const [done, setDone] = useState<boolean[]>(() => items.map(() => false));
  const [burst, setBurst] = useState(0);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(CHECK_KEY) ?? "null");
      if (Array.isArray(saved) && saved.length === items.length) {
        // eslint-disable-next-line react-hooks/set-state-in-effect -- read saved state after hydration
        setDone(saved.map(Boolean));
      }
    } catch {
      /* ignore broken storage */
    }
  }, [items.length]);

  const toggle = (i: number) => {
    const next = done.map((d, j) => (j === i ? !d : d));
    setDone(next);
    try {
      localStorage.setItem(CHECK_KEY, JSON.stringify(next));
    } catch {
      /* ignore */
    }
    if (next.every(Boolean) && !done.every(Boolean)) setBurst((b) => b + 1);
  };

  const count = done.filter(Boolean).length;
  const all = count === items.length;

  return (
    <div className="relative mt-12 rounded-2xl border-4 border-[#473b47] bg-white p-6 shadow-[6px_6px_0px_0px_#473b47] sm:p-8">
      <Confetti burst={burst} />
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <p className="text-2xl font-black text-[#473b47] sm:text-3xl">setup checklist</p>
        <span
          className={`rounded-full border-4 border-[#473b47] px-3 py-1 text-sm font-black ${
            all ? "bg-[#65c3b5] text-white" : "bg-[#fff8e1] text-[#473b47]"
          }`}
        >
          {count}/{items.length} done
        </span>
      </div>

      {/* chunky progress bar */}
      <div className="mb-6 h-5 overflow-hidden rounded-full border-4 border-[#473b47] bg-[#f3faff]">
        <div
          className="h-full rounded-full bg-[#65c3b5] transition-[width] duration-500"
          style={{ width: `${(count / items.length) * 100}%` }}
        />
      </div>

      <ul className="space-y-3 text-lg text-[#473b47]">
        {items.map((item, i) => (
          <li key={item}>
            <label
              className={`flex cursor-pointer items-center gap-3 rounded-xl border-2 px-3 py-2 transition ${
                done[i] ? "border-[#65c3b5] bg-[#e9f8f5]" : "border-transparent hover:bg-[#f3faff]"
              }`}
            >
              <input
                type="checkbox"
                checked={done[i]}
                onChange={() => toggle(i)}
                className="size-6 flex-none accent-[#65c3b5]"
              />
              <span className={done[i] ? "text-[#473b47]/60 line-through decoration-[#65c3b5] decoration-2" : ""}>
                {item}
              </span>
            </label>
          </li>
        ))}
      </ul>

      {all && (
        <div className="mt-6 flex items-center gap-4 rounded-xl border-4 border-dashed border-[#65c3b5] bg-[#e9f8f5] p-4">
          <Image
            src="/stickers/classic/orphmoji-yippee.png"
            alt=""
            width={140}
            height={144}
            className="size-16 flex-none -rotate-6 object-contain"
          />
          <p className="text-lg font-black text-[#473b47]">
            achievement unlocked: <span className="text-[#65c3b5]">ready to code!</span> 🎉
          </p>
        </div>
      )}
      <p className="mt-4 text-sm text-[#473b47]/60">
        Your ticks are saved in this browser, so you can come back later.
      </p>
    </div>
  );
}

/* ── live css playground ────────────────────────────────────── */

const BGS = ["azure", "lavender", "lightyellow", "mistyrose", "honeydew", "#1F2D3D"];
const TEXTS = ["purple", "tomato", "teal", "black", "white", "hotpink"];
const FONTS = [
  { label: "Arial", css: "'Arial', sans-serif" },
  { label: "Georgia", css: "'Georgia', serif" },
  { label: "Courier New", css: "'Courier New', monospace" },
  { label: "Comic Sans MS", css: "'Comic Sans MS', cursive" },
  { label: "Impact", css: "'Impact', sans-serif" },
];
const ALIGNS = ["left", "center", "right"] as const;

function Swatch({ color, active, onClick }: { color: string; active: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={color}
      aria-label={color}
      aria-pressed={active}
      className={`size-9 rounded-full border-4 transition hover:scale-110 ${
        active ? "scale-110 border-[#473b47] ring-4 ring-[#ffd166]" : "border-[#473b47]/30"
      }`}
      style={{ background: color }}
    />
  );
}

export function CssPlayground() {
  const [bg, setBg] = useState("azure");
  const [text, setText] = useState("purple");
  const [font, setFont] = useState(FONTS[0]);
  const [width, setWidth] = useState(200);
  const [align, setAlign] = useState<(typeof ALIGNS)[number]>("center");

  const css = `img {
  width: ${width}px;
}

body {
  text-align: ${align};
  font-family: ${font.css};
  background: ${bg};
  color: ${text};
}`;

  return (
    <div className="my-6 overflow-hidden rounded-2xl border-4 border-[#473b47] bg-white shadow-[6px_6px_0px_0px_#5e6fe5]">
      <div className="flex items-center justify-between border-b-4 border-[#473b47] bg-[#ffd166] px-4 py-2">
        <p className="font-black text-[#473b47]">🎛️ css playground: click stuff and watch!</p>
        <span className="hidden rounded-full bg-[#473b47] px-2 py-0.5 text-xs font-bold text-white sm:inline">
          live
        </span>
      </div>

      <div className="grid gap-6 p-5 lg:grid-cols-[1fr_1.1fr]">
        {/* controls */}
        <div className="space-y-5 text-[#473b47]">
          <div>
            <p className="mb-2 text-sm font-black">
              background: <span className="font-mono text-[#e11d48]">{bg}</span>
            </p>
            <div className="flex flex-wrap gap-2">
              {BGS.map((c) => (
                <Swatch key={c} color={c} active={bg === c} onClick={() => setBg(c)} />
              ))}
            </div>
          </div>
          <div>
            <p className="mb-2 text-sm font-black">
              color: <span className="font-mono text-[#e11d48]">{text}</span>
            </p>
            <div className="flex flex-wrap gap-2">
              {TEXTS.map((c) => (
                <Swatch key={c} color={c} active={text === c} onClick={() => setText(c)} />
              ))}
            </div>
          </div>
          <div>
            <p className="mb-2 text-sm font-black">font-family</p>
            <div className="flex flex-wrap gap-2">
              {FONTS.map((f) => (
                <button
                  key={f.label}
                  type="button"
                  onClick={() => setFont(f)}
                  aria-pressed={font.label === f.label}
                  className={`rounded-lg border-2 border-[#473b47] px-2.5 py-1 text-sm transition ${
                    font.label === f.label ? "bg-[#5e6fe5] text-white" : "bg-white hover:bg-[#f3faff]"
                  }`}
                  style={{ fontFamily: f.css }}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>
          <div>
            <p className="mb-2 text-sm font-black">text-align</p>
            <div className="inline-flex overflow-hidden rounded-lg border-2 border-[#473b47]">
              {ALIGNS.map((a) => (
                <button
                  key={a}
                  type="button"
                  onClick={() => setAlign(a)}
                  aria-pressed={align === a}
                  className={`px-3 py-1 text-sm font-bold ${align === a ? "bg-[#5e6fe5] text-white" : "bg-white"}`}
                >
                  {a}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="mb-2 block text-sm font-black" htmlFor="pg-width">
              img width: <span className="font-mono text-[#e11d48]">{width}px</span>
            </label>
            <input
              id="pg-width"
              type="range"
              min={60}
              max={280}
              step={10}
              value={width}
              onChange={(e) => setWidth(Number(e.target.value))}
              className="w-full accent-[#e11d48]"
            />
          </div>
        </div>

        {/* preview + code */}
        <div className="space-y-4">
          <div className="overflow-hidden rounded-xl border-4 border-[#473b47]">
            <div className="flex items-center gap-1.5 border-b-4 border-[#473b47] bg-[#f3faff] px-3 py-1.5">
              <span className="size-2.5 rounded-full bg-[#e11d48]" />
              <span className="size-2.5 rounded-full bg-[#ffd166]" />
              <span className="size-2.5 rounded-full bg-[#65c3b5]" />
              <span className="ml-2 truncate rounded bg-white px-2 font-mono text-xs text-[#473b47]/60">
                127.0.0.1:5500/index.html
              </span>
            </div>
            <div
              className="min-h-56 p-4 transition-colors duration-300"
              style={{ background: bg, color: text, fontFamily: font.css, textAlign: align }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element -- mirrors the student's plain <img> */}
              <img
                src="https://github.com/hackclub/dinosaurs/raw/main/smart_dinosaur_docs.png"
                alt="Orpheus the dinosaur"
                style={{ width, display: "inline-block" }}
                className="transition-[width] duration-200"
              />
              <p className="mt-2 text-2xl font-bold">Prophet Orpheus</p>
              <p>Coder Dino</p>
              <p>Will code for food</p>
            </div>
          </div>
          <pre className="overflow-x-auto rounded-xl border-4 border-[#473b47] bg-[#1F2D3D] p-4 text-sm leading-relaxed text-[#f3faff]">
            <code>
              <span className="text-[#8b9bb4]">{"/* style.css */\n"}</span>
              {highlight(css, "css")}
            </code>
          </pre>
        </div>
      </div>
    </div>
  );
}

/* ── presenter mode ─────────────────────────────────────────────
   P toggles it. Bigger text, and ← → / space jump between [data-slide]
   blocks, highlighting the current one. Esc leaves. */

function slides() {
  return Array.from(document.querySelectorAll<HTMLElement>("[data-slide]"));
}

/** the slide nearest the top of the screen right now */
function nearest() {
  let best = 0;
  let bestDist = Infinity;
  slides().forEach((el, i) => {
    const d = Math.abs(el.getBoundingClientRect().top - 80);
    if (d < bestDist) {
      bestDist = d;
      best = i;
    }
  });
  return best;
}

export function PresenterMode() {
  const [on, setOn] = useState(false);
  const [index, setIndex] = useState(0);
  const [total, setTotal] = useState(0);
  const indexRef = useRef(0);
  const onRef = useRef(false);

  const goTo = useCallback((i: number) => {
    const all = slides();
    if (!all.length) return;
    const n = Math.max(0, Math.min(all.length - 1, i));
    all.forEach((el) => el.removeAttribute("data-active"));
    all[n].setAttribute("data-active", "");
    all[n].scrollIntoView({ behavior: "smooth", block: "start" });
    indexRef.current = n;
    setIndex(n);
    setTotal(all.length);
  }, []);

  const toggle = useCallback(
    (value?: boolean) => {
      const next = value ?? !onRef.current;
      onRef.current = next;
      setOn(next);
      const root = document.documentElement;
      if (next) {
        root.setAttribute("data-present", "");
        requestAnimationFrame(() => goTo(nearest()));
      } else {
        root.removeAttribute("data-present");
        slides().forEach((el) => el.removeAttribute("data-active"));
      }
    },
    [goTo],
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (t?.tagName === "INPUT" || t?.tagName === "TEXTAREA" || t?.tagName === "SELECT" || t?.isContentEditable)
        return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      if (e.key === "p" || e.key === "P") {
        e.preventDefault();
        toggle();
        return;
      }
      if (!onRef.current) return;

      if (["ArrowRight", "ArrowDown", "PageDown", " "].includes(e.key)) {
        e.preventDefault();
        goTo(indexRef.current + 1);
      } else if (["ArrowLeft", "ArrowUp", "PageUp"].includes(e.key)) {
        e.preventDefault();
        goTo(indexRef.current - 1);
      } else if (e.key === "Escape") {
        toggle(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.documentElement.removeAttribute("data-present");
    };
  }, [goTo, toggle]);

  if (!on) {
    return (
      <button
        type="button"
        onClick={() => toggle(true)}
        className="fixed bottom-5 right-5 z-40 hidden items-center gap-2 rounded-full border-4 border-[#473b47] bg-[#ffd166] px-4 py-2 font-black text-[#473b47] shadow-[4px_4px_0px_0px_#473b47] transition-all hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-[2px_2px_0px_0px_#473b47] md:flex"
      >
        🎤 present <kbd className="rounded border-2 border-[#473b47] bg-white px-1.5 text-xs">P</kbd>
      </button>
    );
  }

  return (
    <div className="fixed bottom-5 left-1/2 z-40 flex -translate-x-1/2 items-center gap-2 rounded-full border-4 border-[#473b47] bg-white p-1.5 font-black text-[#473b47] shadow-[4px_4px_0px_0px_#473b47]">
      <button
        type="button"
        onClick={() => goTo(index - 1)}
        className="grid size-10 place-items-center rounded-full bg-[#f3faff] text-xl hover:bg-[#ffd166]"
        aria-label="Previous"
      >
        ←
      </button>
      <span className="min-w-24 text-center tabular-nums">
        {index + 1} / {total}
      </span>
      <button
        type="button"
        onClick={() => goTo(index + 1)}
        className="grid size-10 place-items-center rounded-full bg-[#f3faff] text-xl hover:bg-[#ffd166]"
        aria-label="Next"
      >
        →
      </button>
      <button
        type="button"
        onClick={() => toggle(false)}
        className="rounded-full bg-[#e11d48] px-4 py-2 text-sm text-white hover:bg-[#be123c]"
      >
        exit <span className="opacity-70">(esc)</span>
      </button>
    </div>
  );
}

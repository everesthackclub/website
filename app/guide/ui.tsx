import Link from "next/link";
import type { ReactNode } from "react";
import { CopyButton } from "./interactive";
import { highlight, langOf } from "./highlight";

/* ── Palette (same as the rest of the site) ─────────────────── */
export const RED = "#e11d48";
export const BLUE = "#5e6fe5";
export const TEAL = "#65c3b5";
export const INK = "#473b47";
export const SUN = "#ffd166";

/* ── building blocks ────────────────────────────────────────── */

export function Code({ file, children }: { file?: string; children: string }) {
  const lang = langOf(file);
  const icon =
    lang === "terminal" ? "⌨️" : lang === "html" ? "📄" : lang === "css" ? "🎨" : lang === "js" ? "⚡" : "📁";
  return (
    <div className="my-4 overflow-hidden rounded-xl border-4 border-[#473b47] bg-[#1F2D3D] text-left shadow-[4px_4px_0px_0px_#473b47]">
      <div className="flex items-center gap-2 border-b-4 border-[#473b47] bg-[#f3faff] px-3 py-1.5">
        <span className="flex gap-1.5" aria-hidden>
          <span className="size-3 rounded-full border-2 border-[#473b47] bg-[#e11d48]" />
          <span className="size-3 rounded-full border-2 border-[#473b47] bg-[#ffd166]" />
          <span className="size-3 rounded-full border-2 border-[#473b47] bg-[#65c3b5]" />
        </span>
        {file && (
          <span className="ml-1 font-mono text-sm font-bold text-[#473b47]">
            <span aria-hidden>{icon} </span>
            {file}
          </span>
        )}
        {lang === "terminal" && (
          <span className="ml-auto">
            <CopyButton text={children} />
          </span>
        )}
      </div>
      <pre className="overflow-x-auto p-4 text-sm leading-relaxed text-[#f3faff] sm:text-base">
        <code>{highlight(children, lang)}</code>
      </pre>
    </div>
  );
}

export function Inline({ children }: { children: ReactNode }) {
  return (
    <code className="rounded-md border-2 border-[#473b47]/20 bg-[#f3faff] px-1.5 py-0.5 font-mono text-[0.9em] text-[#e11d48]">
      {children}
    </code>
  );
}

/** speech-bubble tip from Orpheus */
export function Tip({ title = "pro tip", children }: { title?: string; children: ReactNode }) {
  return (
    <div className="my-5 flex items-start gap-3">
      <DinoFace className="mt-1 size-12 flex-none -rotate-6" />
      <div className="relative flex-1 rounded-2xl border-4 border-[#473b47] bg-[#fff8e1] p-4 text-[#473b47] shadow-[3px_3px_0px_0px_#473b47]">
        {/* bubble tail */}
        <span
          className="absolute -left-[13px] top-4 size-5 rotate-45 border-b-4 border-l-4 border-[#473b47] bg-[#fff8e1]"
          aria-hidden
        />
        <p className="relative mb-1 text-sm font-black uppercase tracking-wider">💡 {title}</p>
        <div className="relative leading-relaxed">{children}</div>
      </div>
    </div>
  );
}

/** red "common mistake" warning */
export function Oops({ title = "watch out!", children }: { title?: string; children: ReactNode }) {
  return (
    <div className="my-5 rounded-2xl border-4 border-[#e11d48] bg-[#fff1f3] p-4 text-[#473b47]">
      <p className="mb-1 flex items-center gap-2 text-sm font-black uppercase tracking-wider text-[#e11d48]">
        <WarnIcon className="size-6" /> {title}
      </p>
      <div className="leading-relaxed">{children}</div>
    </div>
  );
}

/** taped sticky note: something for the students to try themselves */
export function Challenge({ children, color = SUN }: { children: ReactNode; color?: string }) {
  return (
    <div
      data-slide
      className="relative mx-auto my-8 max-w-xl rotate-1 scroll-mt-24 p-6 pt-8 text-[#473b47] shadow-[6px_8px_0px_0px_rgba(71,59,71,0.25)]"
      style={{ background: color }}
    >
      <Tape className="absolute -top-4 left-1/2 w-28 -translate-x-1/2 -rotate-3" />
      <p className="mb-2 text-sm font-black uppercase tracking-widest">🧑‍💻 your turn!</p>
      <div className="text-lg font-bold leading-relaxed">{children}</div>
    </div>
  );
}

/** "spot the bug" card: tap to reveal the answer */
export function BugHunt({ code, file, answer }: { code: string; file: string; answer: ReactNode }) {
  return (
    <div className="rounded-2xl border-4 border-[#473b47] bg-white p-4 shadow-[4px_4px_0px_0px_#473b47]">
      <Code file={file}>{code}</Code>
      <details className="group">
        <summary className="flex cursor-pointer list-none items-center justify-center gap-2 rounded-xl border-4 border-dashed border-[#473b47]/40 py-2 font-black text-[#473b47] transition hover:border-[#e11d48] hover:text-[#e11d48] [&::-webkit-details-marker]:hidden">
          <span className="group-open:hidden">🔍 tap to reveal the bug</span>
          <span className="hidden group-open:inline">🐛 got it!</span>
        </summary>
        <div className="mt-3 rounded-xl bg-[#e9f8f5] p-3 text-[#473b47]">{answer}</div>
      </details>
    </div>
  );
}

/** fake browser window showing what the page looks like */
export function Browser({
  children,
  url = "127.0.0.1:5500/index.html",
  className = "",
  style,
}: {
  children: ReactNode;
  url?: string;
  className?: string;
  style?: React.CSSProperties;
}) {
  return (
    <figure className="my-5 overflow-hidden rounded-xl border-4 border-[#473b47] bg-white shadow-[4px_4px_0px_0px_#65c3b5]">
      <div className="flex items-center gap-2 border-b-4 border-[#473b47] bg-[#f3faff] px-3 py-1.5">
        <span className="flex gap-1.5" aria-hidden>
          <span className="size-3 rounded-full border-2 border-[#473b47] bg-[#e11d48]" />
          <span className="size-3 rounded-full border-2 border-[#473b47] bg-[#ffd166]" />
          <span className="size-3 rounded-full border-2 border-[#473b47] bg-[#65c3b5]" />
        </span>
        <span className="ml-1 flex-1 truncate rounded-md border-2 border-[#473b47]/20 bg-white px-2 font-mono text-xs text-[#473b47]/70">
          🔒 {url}
        </span>
        <span className="rounded-full bg-[#65c3b5] px-2 py-0.5 text-[10px] font-black uppercase text-white">
          preview
        </span>
      </div>
      <div className={`min-h-28 p-5 ${className}`} style={style}>
        {children}
      </div>
    </figure>
  );
}

/** the real dino image students use */
export function Dino({ width = 120 }: { width?: number }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- same plain <img> the students write
    <img
      src="https://github.com/hackclub/dinosaurs/raw/main/smart_dinosaur_docs.png"
      alt="Orpheus the dinosaur"
      style={{ width, display: "inline-block" }}
    />
  );
}

const STEP_TILTS = ["-rotate-6", "rotate-3", "-rotate-2", "rotate-6", "-rotate-3", "rotate-2"];

export function Step({
  n,
  title,
  color,
  emoji,
  muted = false,
  children,
}: {
  n: number;
  title: string;
  color: string;
  emoji?: string;
  /** greyed out: not covered in workshops yet. Colour comes back on hover/focus. */
  muted?: boolean;
  children: ReactNode;
}) {
  return (
    <article
      data-slide
      tabIndex={muted ? 0 : undefined}
      className={
        muted
          ? "relative scroll-mt-24 rounded-3xl border-4 border-dashed border-[#473b47]/40 bg-white p-6 opacity-80 grayscale transition duration-300 hover:opacity-100 hover:grayscale-0 focus-within:opacity-100 focus-within:grayscale-0 focus:opacity-100 focus:grayscale-0 sm:p-8"
          : "relative scroll-mt-24 rounded-3xl border-4 border-[#473b47] bg-white p-6 shadow-[8px_8px_0px_0px_#473b47] sm:p-8"
      }
    >
      {muted && (
        <span className="absolute right-4 top-4 rounded-full bg-[#473b47]/10 px-3 py-1 text-xs font-bold uppercase text-[#473b47]/70">
          🔒 locked level
        </span>
      )}
      <div className={`mb-5 flex items-center gap-4 ${muted ? "pr-32 max-sm:pr-0 max-sm:pt-6" : ""}`}>
        <span className={`relative flex-none ${STEP_TILTS[n % STEP_TILTS.length]}`}>
          <Blob color={color} className="size-16" />
          <span className="absolute inset-0 grid place-items-center text-2xl font-black text-white">{n}</span>
          {emoji && (
            <span className="absolute -bottom-1 -right-2 text-2xl drop-shadow-sticker" aria-hidden>
              {emoji}
            </span>
          )}
        </span>
        <h3 className="text-2xl font-black leading-tight text-[#473b47] sm:text-3xl">{title}</h3>
      </div>
      <div className="space-y-3 text-lg leading-relaxed text-[#473b47]">{children}</div>
    </article>
  );
}

export function PartHeader({
  world,
  part,
  title,
  blurb,
  color,
  children,
}: {
  world: number;
  part: string;
  title: string;
  blurb: string;
  color: string;
  children?: ReactNode;
}) {
  return (
    <div data-slide className="relative mb-14 scroll-mt-24 text-center">
      <div className="relative mx-auto mb-4 inline-block">
        <Burst color={color} className="mx-auto size-28 animate-spin-slow" />
        <span className="absolute inset-0 grid place-items-center text-white">
          <span>
            <span className="block text-xs font-black uppercase tracking-widest">world</span>
            <span className="block text-4xl font-black leading-none">{world}</span>
          </span>
        </span>
      </div>
      <span
        className="block w-fit mx-auto rounded-full border-4 border-[#473b47] px-4 py-1.5 text-sm font-black uppercase text-white shadow-[3px_3px_0px_0px_#473b47]"
        style={{ background: color }}
      >
        {part}
      </span>
      <h2 className="mt-5 text-5xl font-black text-[#473b47] sm:text-7xl">
        <span className="relative inline-block">
          {title}
          <Scribble color={color} className="absolute -bottom-3 left-0 h-4 w-full" />
        </span>
      </h2>
      <p className="mx-auto mt-6 max-w-2xl text-xl text-[#473b47]">{blurb}</p>
      {children}
    </div>
  );
}

/** small label that splits part 3 into "next session", "after that", ... */
export function Stage({
  when,
  title,
  emoji,
  done = false,
}: {
  when: string;
  title: string;
  emoji: string;
  done?: boolean;
}) {
  return (
    <div data-slide className="mt-10 flex scroll-mt-24 items-center gap-4 first:mt-0">
      <div
        className={`h-1 flex-1 rounded border-t-4 border-dashed ${done ? "border-[#65c3b5]" : "border-[#473b47]/25"}`}
        aria-hidden
      />
      <p
        className={`rounded-2xl border-4 px-5 py-2 text-center ${
          done
            ? "border-[#473b47] bg-white text-[#473b47] shadow-[4px_4px_0px_0px_#473b47]"
            : "border-dashed border-[#473b47]/30 bg-white text-[#473b47]/70"
        }`}
      >
        <span className={`block text-xs font-black uppercase tracking-widest ${done ? "text-[#65c3b5]" : ""}`}>
          {when}
        </span>
        <span className="block text-2xl font-black">
          <span aria-hidden>{emoji} </span>
          {title}
        </span>
      </p>
      <div
        className={`h-1 flex-1 rounded border-t-4 border-dashed ${done ? "border-[#65c3b5]" : "border-[#473b47]/25"}`}
        aria-hidden
      />
    </div>
  );
}

/** margin → border → padding → content, drawn as nested boxes */
export function BoxModel() {
  return (
    <div className="my-4 rounded-xl border-2 border-dashed border-[#e11d48] bg-[#fff1f3] p-3 text-sm font-bold sm:p-5">
      <p className="mb-2 text-[#e11d48]">margin (space outside)</p>
      <div className="rounded-lg border-4 border-[#473b47] bg-white p-3 sm:p-5">
        <p className="mb-2 text-[#473b47]">border</p>
        <div className="rounded-md bg-[#e8f3ff] p-3 sm:p-5">
          <p className="mb-2 text-[#5e6fe5]">padding (space inside)</p>
          <div className="rounded bg-[#65c3b5] px-3 py-4 text-center text-white">content: your text and images</div>
        </div>
      </div>
    </div>
  );
}

export function ExtLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="font-bold text-[#5e6fe5] underline decoration-wavy decoration-2 underline-offset-4 hover:text-[#e11d48]"
    >
      {children}
    </a>
  );
}

/* ── quest map: the whole course as a game level map ───────── */

const QUEST = [
  { href: "#setup", label: "setup", color: TEAL, x: 70, y: 150, icon: "🛠️" },
  { href: "#html-css", label: "html & css", color: BLUE, x: 230, y: 70, icon: "📄" },
  { href: "#coming-up", label: "more css", color: BLUE, x: 420, y: 150, icon: "📦" },
  { href: "#coming-up", label: "javascript", color: RED, x: 590, y: 65, icon: "⚡" },
  { href: "#coming-up", label: "ship it", color: TEAL, x: 760, y: 150, icon: "🚀" },
  { href: "#coming-up", label: "waffles", color: "#f59e0b", x: 920, y: 70, icon: "🧇" },
];

function questSub(i: number, at: number) {
  if (i <= at) return "✓ covered";
  if (i === at + 1) return "next";
  if (i === QUEST.length - 1) return "boss level";
  if (i === at + 2) return "after that";
  return "then";
}

export function QuestMap({ coveredThrough }: { coveredThrough: number }) {
  const at = coveredThrough;
  const quest = QUEST.map((q, i) => ({ ...q, done: i <= at, sub: questSub(i, at) }));
  const path = QUEST.map((q, i) => {
    if (i === 0) return `M ${q.x} ${q.y}`;
    const p = QUEST[i - 1];
    const mx = (p.x + q.x) / 2;
    return `C ${mx} ${p.y}, ${mx} ${q.y}, ${q.x} ${q.y}`;
  }).join(" ");
  // the "we are here" pin sits between the last covered stop and the next one
  const here = QUEST[at];
  const next = QUEST[at + 1];
  const pin = next ? { x: (here.x + next.x) / 2, y: (here.y + next.y) / 2 } : { x: here.x + 40, y: here.y + 70 };
  const labelX = Math.max(62, Math.min(938, pin.x));
  const doneLabels = quest.filter((q) => q.done).map((q) => q.label);
  const nextLabels = quest.filter((q) => !q.done).map((q) => q.label);

  return (
    <div className="mt-10 rounded-3xl border-4 border-[#473b47] bg-white/90 p-4 shadow-[8px_8px_0px_0px_#473b47]">
      <p className="px-2 text-sm font-black uppercase tracking-widest text-[#473b47]/60">🗺️ the quest map</p>

      {/* desktop: winding path */}
      <svg
        viewBox="0 0 1000 230"
        className="hidden w-full md:block"
        role="img"
        aria-label={`Course map. Covered: ${doneLabels.join(", ")}.${nextLabels.length ? ` Still to come: ${nextLabels.join(", ")}.` : ""}`}
      >
        <path d={path} fill="none" stroke="#473b47" strokeOpacity={0.15} strokeWidth={22} strokeLinecap="round" />
        <path d={path} fill="none" stroke="#473b47" strokeWidth={4} strokeDasharray="2 14" strokeLinecap="round" />
        {quest.map((q) => (
          <a key={q.label} href={q.href} className="group">
            <g className="origin-center transition-transform" style={{ transformBox: "fill-box" }}>
              <circle
                cx={q.x}
                cy={q.y}
                r={34}
                fill={q.done ? q.color : "#e7e5e4"}
                stroke="#473b47"
                strokeWidth={5}
                className="transition group-hover:brightness-110"
              />
              <text x={q.x} y={q.y + 10} textAnchor="middle" fontSize={28}>
                {q.done ? q.icon : "🔒"}
              </text>
              {q.done && (
                <g>
                  <circle cx={q.x + 26} cy={q.y - 26} r={13} fill="#ffd166" stroke="#473b47" strokeWidth={4} />
                  <path
                    d={`M ${q.x + 20} ${q.y - 26} l 4 5 l 8 -9`}
                    fill="none"
                    stroke="#473b47"
                    strokeWidth={4}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </g>
              )}
              <text
                x={q.x}
                y={q.y + 62}
                textAnchor="middle"
                fontSize={20}
                fontWeight={900}
                fill="#473b47"
                className="group-hover:fill-[#e11d48]"
              >
                {q.label}
              </text>
              <text
                x={q.x}
                y={q.y + 82}
                textAnchor="middle"
                fontSize={13}
                fontWeight={700}
                fill="#473b47"
                fillOpacity={0.55}
              >
                {q.sub}
              </text>
            </g>
          </a>
        ))}
        {/* you-are-here pin */}
        <a href="#progress">
          <g className="animate-[float_3s_ease-in-out_infinite]">
            <path
              d={`M ${pin.x} ${pin.y + 18} c -22 -26 -22 -36 -22 -44 a 22 22 0 0 1 44 0 c 0 8 0 18 -22 44 z`}
              fill="#e11d48"
              stroke="#473b47"
              strokeWidth={4}
            />
            <circle cx={pin.x} cy={pin.y - 26} r={8} fill="white" stroke="#473b47" strokeWidth={3} />
            <rect x={labelX - 58} y={pin.y - 92} width={116} height={30} rx={15} fill="#473b47" />
            <text x={labelX} y={pin.y - 71} textAnchor="middle" fontSize={15} fontWeight={900} fill="white">
              we are here!
            </text>
          </g>
        </a>
      </svg>

      {/* mobile: simple list */}
      <ol className="mt-3 space-y-2 md:hidden">
        {quest.map((q, i) => (
          <li key={q.label}>
            {i === at + 1 && (
              <a
                href="#progress"
                className="mb-2 flex items-center gap-2 rounded-xl bg-[#e11d48] px-3 py-1.5 text-sm font-black text-white"
              >
                📍 we are here!
              </a>
            )}
            <a
              href={q.href}
              className={`flex items-center gap-3 rounded-xl border-4 px-3 py-2 font-black text-[#473b47] ${q.done ? "border-[#473b47] bg-white" : "border-dashed border-[#473b47]/30 bg-[#f4f4f5] text-[#473b47]/60"}`}
            >
              <span
                className="grid size-9 place-items-center rounded-full text-lg"
                style={{ background: q.done ? q.color : "#e7e5e4" }}
              >
                {q.done ? q.icon : "🔒"}
              </span>
              <span className="flex-1">{q.label}</span>
              <span className="text-xs uppercase opacity-60">{q.sub}</span>
            </a>
            {i === at && i === quest.length - 1 && (
              <a
                href="#progress"
                className="mt-2 flex items-center gap-2 rounded-xl bg-[#e11d48] px-3 py-1.5 text-sm font-black text-white"
              >
                📍 we are here: all done!
              </a>
            )}
          </li>
        ))}
      </ol>
    </div>
  );
}

/* ── SVG doodles & shapes ───────────────────────────────────── */

export function Blob({ color, className = "" }: { color: string; className?: string }) {
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden>
      <path
        d="M50 4c14 0 29 6 37 18s9 27 5 40-14 26-28 31-30 3-41-6S4 63 5 48 14 17 26 10 38 4 50 4z"
        fill={color}
        stroke="#473b47"
        strokeWidth={6}
      />
    </svg>
  );
}

export function Burst({ color, className = "" }: { color: string; className?: string }) {
  const pts = Array.from({ length: 28 }, (_, i) => {
    const a = (i / 28) * Math.PI * 2;
    const r = i % 2 ? 40 : 48;
    return `${50 + Math.cos(a) * r},${50 + Math.sin(a) * r}`;
  }).join(" ");
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden>
      <polygon points={pts} fill={color} stroke="#473b47" strokeWidth={3} strokeLinejoin="round" />
    </svg>
  );
}

export function Scribble({ color, className = "" }: { color: string; className?: string }) {
  return (
    <svg viewBox="0 0 300 16" preserveAspectRatio="none" className={className} aria-hidden>
      <path
        d="M3 10 C 40 2, 70 14, 110 8 S 180 3, 220 9 S 280 12, 297 5"
        fill="none"
        stroke={color}
        strokeWidth={6}
        strokeLinecap="round"
      />
    </svg>
  );
}

export function Sparkle({ color = SUN, className = "" }: { color?: string; className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden>
      <path
        d="M20 2 C22 14 26 18 38 20 C26 22 22 26 20 38 C18 26 14 22 2 20 C14 18 18 14 20 2Z"
        fill={color}
        stroke="#473b47"
        strokeWidth={2.5}
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function CurlyArrow({ className = "", color = INK }: { className?: string; color?: string }) {
  return (
    <svg viewBox="0 0 120 80" className={className} aria-hidden>
      <path
        d="M6 10 C 40 0, 70 10, 60 34 S 30 56, 56 66 S 96 66, 108 56"
        fill="none"
        stroke={color}
        strokeWidth={4}
        strokeLinecap="round"
      />
      <path
        d="M94 50 L109 55 L101 69"
        fill="none"
        stroke={color}
        strokeWidth={4}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function Squiggle({ className = "", color = RED }: { className?: string; color?: string }) {
  return (
    <svg viewBox="0 0 80 24" className={className} aria-hidden>
      <path
        d="M4 12 q 9 -12 18 0 t 18 0 t 18 0 t 18 0"
        fill="none"
        stroke={color}
        strokeWidth={5}
        strokeLinecap="round"
      />
    </svg>
  );
}

export function Tape({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 30" className={className} aria-hidden>
      <path
        d="M4 4 L116 2 L113 9 L118 15 L114 22 L117 28 L3 28 L7 21 L2 15 L6 9 Z"
        fill="#ffffff"
        fillOpacity={0.65}
        stroke="#473b47"
        strokeOpacity={0.2}
        strokeWidth={1.5}
      />
    </svg>
  );
}

export function WarnIcon({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden>
      <path d="M16 3 L30 28 H2 Z" fill="#ffd166" stroke="#473b47" strokeWidth={3} strokeLinejoin="round" />
      <path d="M16 12 V19" stroke="#473b47" strokeWidth={3.5} strokeLinecap="round" />
      <circle cx="16" cy="23.5" r="2" fill="#473b47" />
    </svg>
  );
}

/** a goofy little dino head for the tip bubbles */
export function DinoFace({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden>
      {/* spikes */}
      <path
        d="M14 18 l4 -10 l5 9 l5 -11 l5 11 l6 -9 l3 10"
        fill="#e11d48"
        stroke="#473b47"
        strokeWidth={3}
        strokeLinejoin="round"
      />
      {/* head */}
      <path
        d="M8 40 C6 24 16 15 32 15 C50 15 60 24 58 38 C57 50 46 56 32 56 C18 56 9 52 8 40Z"
        fill="#65c3b5"
        stroke="#473b47"
        strokeWidth={3.5}
      />
      {/* eyes */}
      <circle cx="24" cy="31" r="6" fill="white" stroke="#473b47" strokeWidth={2.5} />
      <circle cx="42" cy="31" r="6" fill="white" stroke="#473b47" strokeWidth={2.5} />
      <circle cx="25.5" cy="32" r="2.6" fill="#473b47" />
      <circle cx="43.5" cy="32" r="2.6" fill="#473b47" />
      {/* smile */}
      <path d="M22 44 Q32 52 44 44" fill="none" stroke="#473b47" strokeWidth={3} strokeLinecap="round" />
      {/* blush */}
      <ellipse cx="16" cy="42" rx="3.5" ry="2" fill="#e11d48" opacity={0.45} />
      <ellipse cx="50" cy="42" rx="3.5" ry="2" fill="#e11d48" opacity={0.45} />
    </svg>
  );
}

export function PillLink({
  href,
  color,
  children,
  dashed = false,
}: {
  href: string;
  color: string;
  children: ReactNode;
  dashed?: boolean;
}) {
  const cls = dashed
    ? "rounded-full border-4 border-dashed border-[#473b47]/40 bg-white/70 px-5 py-2 font-bold text-[#473b47]/60 transition-colors hover:text-[#473b47]"
    : "rounded-full border-4 border-[#473b47] px-5 py-2 font-bold text-white shadow-[4px_4px_0px_0px_#473b47] transition-all hover:-rotate-2 hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-[2px_2px_0px_0px_#473b47]";
  if (href.startsWith("/")) {
    return (
      <Link href={href} className={cls} style={dashed ? undefined : { background: color }}>
        {children}
      </Link>
    );
  }
  return (
    <a href={href} className={cls} style={dashed ? undefined : { background: color }}>
      {children}
    </a>
  );
}

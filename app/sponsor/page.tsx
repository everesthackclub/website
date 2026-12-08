import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import HomeNav from "../components/HomeNav";
import DraggableSticker from "../components/DraggableSticker";
import { prisma } from "@/app/lib/prisma";
import { CONTACT_EMAIL, FOUNDERS, SOCIALS, WHATSAPP_URL } from "../lib/site";

export const metadata: Metadata = {
  title: "Sponsor Us - Everest Hack Club",
  description:
    "Partner with Everest Hack Club, a student-led Hack Club chapter in Biratnagar, Nepal. Help us feed and equip young builders at Hack Week.",
};

// numbers refresh every 10 min without a redeploy
export const revalidate = 600;

const MAIL = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent("Sponsorship – Everest Hack Club")}`;
const LINKEDIN = SOCIALS.find((s) => s.name === "LinkedIn")?.href;

async function getStats() {
  try {
    const [sessions, people, checkIns, classes] = await Promise.all([
      prisma.event.count({ where: { OR: [{ isCompleted: true }, { date: { lt: new Date() } }] } }),
      prisma.attendee.groupBy({ by: ["email"] }).then((r) => r.length),
      prisma.attendee.count({ where: { isCheckedIn: true } }),
      prisma.attendee.groupBy({ by: ["class"] }).then((r) => r.length),
    ]);
    return { sessions, people, checkIns, classes };
  } catch (e) {
    console.error("sponsor stats:", e);
    return null;
  }
}

// edit these freely — they're what a sponsor reads first
const fundUses = [
  { title: "Food for Hack Week", text: "Meals and snacks so students can stay and build all day instead of heading home hungry.", tag: "main need" },
  { title: "Prizes & swag", text: "Small rewards for the projects students ship — the thing that keeps beginners coming back." },
  { title: "Venue & internet", text: "A space with reliable Wi-Fi and power for everyone's laptops." },
  { title: "Workshop materials", text: "Hardware kits, printing and supplies for hands-on sessions." },
];

const benefits = [
  { title: "Your logo on our website", text: "On this page and on the Hack Week event page that every participant visits to RSVP." },
  { title: "On the Hack Week banner & slides", text: "Seen by every student in the room for the whole event." },
  { title: "Shout-outs on social media", text: "A thank-you post on our Instagram and LinkedIn, tagging your brand." },
  { title: "A slot to speak", text: "A short talk or demo at the event — introduce your company to young builders." },
  { title: "Meet future talent", text: "Connect with motivated students who code, design and build in their free time." },
  { title: "An impact report", text: "After the event we send photos, attendance numbers and what students built with your support." },
];

const steps = [
  { n: "1", title: "Say hello", text: "Email or message us — tell us how you'd like to help." },
  { n: "2", title: "Quick chat", text: "We'll share our plans for Hack Week and answer your questions." },
  { n: "3", title: "We make it official", text: "We send a written confirmation, and a receipt for any contribution." },
  { n: "4", title: "See the impact", text: "Your brand at the event, then a report with photos and numbers." },
];

const photos = [
  "/events/past/first-weekly-workshop/IMG_1128.webp",
  "/events/past/first-weekly-workshop/IMG_1141.jpeg",
  "/events/past/first-weekly-workshop/IMG_1133.webp",
  "/events/past/first-weekly-workshop/IMG_1142.jpeg",
  "/events/past/first-weekly-workshop/IMG_1140.webp",
];

const builtPhotos = [
  { src: "/events/past/second-session/session2-1.webp", caption: "Live-coding a website, step by step" },
  { src: "/events/past/second-session/session2-2.webp", caption: "A portfolio site, committed to GitHub" },
  { src: "/events/past/second-session/session2-3.webp", caption: "Seeing their own site in the browser" },
  { src: "/events/past/second-session/session2-5.webp", caption: "\u201c2nd session of hackclub, its cool and fun\u201d" },
  { src: "/events/past/second-session/session2-4.webp", caption: "First HTML page, first image" },
  { src: "/events/past/second-session/session2-7.webp", caption: "Helping each other debug, side by side" },
];

function Check() {
  return (
    <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-[#e11d48] text-white">
      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="20 6 9 17 4 12" />
      </svg>
    </span>
  );
}

export default async function SponsorPage() {
  const stats = await getStats();
  const statItems = stats
    ? [
        { value: stats.sessions, label: stats.sessions === 1 ? "session held" : "sessions held" },
        { value: stats.people, label: "students signed up" },
        { value: stats.checkIns, label: "check-ins at the door" },
        { value: stats.classes, label: stats.classes === 1 ? "grade reached" : "grades reached" },
      ].filter((s) => s.value > 0)
    : [];

  return (
    <div className="min-h-screen bg-grid">
      <Image src="/topbar-everest.svg" alt="" role="presentation" width={1920} height={80} className="h-auto w-full" priority />

      {/* hero */}
      <div className="relative">
        <HomeNav />
        <div className="absolute top-24 right-10 z-10 max-lg:hidden">
          <DraggableSticker src="/stickers/classic/hcb.png" alt="" width={110} shadow className="rotate-6" />
        </div>
        <div className="absolute top-40 left-10 z-10 max-lg:hidden">
          <DraggableSticker src="/stickers/classic/orpheus-boba.png" alt="" width={100} shadow className="-rotate-6" />
        </div>

        <section className="px-6 sm:px-12 pt-12 pb-20 text-center">
          <p className="inline-flex items-center gap-2 rounded-full border-2 border-[#473b47] bg-white px-4 py-1.5 text-sm font-bold text-[#473b47] mb-8">
            <Image src="/Image/flag-standalone.svg" alt="" width={18} height={18} />
            Official Hack Club chapter · Biratnagar, Nepal
          </p>
          <h1 className="text-5xl sm:text-7xl font-black tracking-tight text-[#473b47] leading-[1.05]">
            help us fuel the
            <br />
            <span className="text-[#e11d48]">next builders of Nepal</span>
          </h1>
          <p className="mx-auto mt-8 max-w-2xl text-xl sm:text-2xl font-bold text-[#473b47]/80">
            Everest Hack Club is a free, student-run coding club. We&apos;re planning our first <b className="text-[#473b47]">Hack Week</b> and
            looking for partners to help feed and equip the students who come to build.
          </p>
          <div className="mt-10 flex flex-wrap justify-center gap-4">
            <a href={MAIL} className="flex h-14 items-center rounded-full bg-[#e11d48] px-7 text-xl font-bold text-white transition hover:scale-105 active:scale-100">
              Become a sponsor →
            </a>
            <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer" className="flex h-14 items-center rounded-full border-4 border-[#473b47] bg-white px-7 text-xl font-bold text-[#473b47] transition hover:scale-105 active:scale-100">
              Message us on WhatsApp
            </a>
          </div>
        </section>
      </div>

      {/* live numbers */}
      {statItems.length > 0 && (
        <section className="px-6 sm:px-12 pb-20">
          <div className="mx-auto max-w-5xl rounded-3xl border-4 border-[#473b47] bg-white shadow-[8px_8px_0_0_#473b47]">
            <div className={`grid grid-cols-2 ${statItems.length >= 4 ? "md:grid-cols-4" : "md:grid-cols-3"} divide-[#473b47]/10 [&>*]:border-[#473b47]/10 max-md:[&>*:nth-child(-n+2)]:border-b-2 md:divide-x-2`}>
              {statItems.map((s) => (
                <div key={s.label} className="p-6 sm:p-8 text-center">
                  <p className="text-5xl sm:text-6xl font-black text-[#e11d48] tabular-nums">{s.value}</p>
                  <p className="mt-2 font-bold text-[#473b47]">{s.label}</p>
                </div>
              ))}
            </div>
            <p className="border-t-2 border-[#473b47]/10 px-6 py-3 text-center text-sm font-medium text-[#473b47]/60">
              Live from our event check-in system — every number here is a real RSVP or a real ticket scanned at the door.
            </p>
          </div>
        </section>
      )}

      {/* who we are + photos */}
      <section className="bg-gradient-to-br from-[#f3faff] to-[#e8f3ff] px-6 sm:px-12 py-20">
        <div className="mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-2">
          <div>
            <h2 className="text-4xl sm:text-5xl font-black text-[#473b47]">who we are</h2>
            <div className="mt-6 space-y-4 text-lg leading-relaxed text-[#473b47]">
              <p>
                We&apos;re a group of students in Biratnagar who started a chapter of{" "}
                <a href="https://hackclub.com" target="_blank" rel="noopener noreferrer" className="font-bold text-[#e11d48] underline underline-offset-2">
                  Hack Club
                </a>
                , the global nonprofit network of teen coders.
              </p>
              <p>
                Our hack sessions are <b>free for every student</b>. Beginners write their first lines of code next to students who&apos;ve
                been building for years — and everyone leaves having shipped something real.
              </p>
              <p>
                Everything is run by students: we plan the sessions, teach the workshops and even built the RSVP and ticket-scanning system
                this website runs on.
              </p>
            </div>
          </div>
          <div className="grid grid-cols-6 grid-rows-2 gap-3 h-[420px]">
            {photos.map((src, i) => (
              <div
                key={src}
                className={`relative overflow-hidden rounded-2xl border-4 border-[#473b47] ${
                  ["col-span-4 row-span-1", "col-span-2", "col-span-2", "col-span-2", "col-span-2"][i]
                }`}
              >
                <Image src={src} alt="Students at an Everest Hack Club session" fill sizes="(max-width: 1024px) 50vw, 25vw" className="object-cover" />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* proof: what students built */}
      <section className="px-6 sm:px-12 py-20">
        <div className="mx-auto max-w-6xl">
          <div className="mb-10 text-center">
            <h2 className="text-4xl sm:text-5xl font-black text-[#473b47]">what students built</h2>
            <p className="mx-auto mt-4 max-w-2xl text-xl text-[#473b47]">
              Real photos from Hack Session #2 (Dec 5, 2026): every student coded and styled their own website from scratch.
            </p>
          </div>
          <figure className="mb-4 overflow-hidden rounded-2xl border-4 border-[#473b47] bg-white">
            <div className="relative aspect-[4/3] sm:aspect-[16/9]">
              <Image
                src="/events/past/second-session/group-photo.webp"
                alt="Everest Hack Club members after a hack session"
                fill
                sizes="(max-width: 1152px) 100vw, 1152px"
                className="object-cover object-[50%_70%]"
              />
            </div>
            <figcaption className="border-t-4 border-[#473b47] px-3 py-2 text-sm font-bold text-[#473b47]">
              The crew after a session: students from different schools, all coding together
            </figcaption>
          </figure>
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">
            {builtPhotos.map((p) => (
              <figure key={p.src} className="overflow-hidden rounded-2xl border-4 border-[#473b47] bg-white">
                <div className="relative aspect-[3/4]">
                  <Image src={p.src} alt={p.caption} fill sizes="(max-width: 1024px) 50vw, 33vw" className="object-cover" />
                </div>
                <figcaption className="border-t-4 border-[#473b47] px-3 py-2 text-sm font-bold text-[#473b47]">{p.caption}</figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* what support pays for */}
      <section className="px-6 sm:px-12 py-20">
        <div className="mx-auto max-w-6xl">
          <div className="mb-12 text-center">
            <h2 className="text-4xl sm:text-5xl font-black text-[#473b47]">where your support goes</h2>
            <p className="mx-auto mt-4 max-w-2xl text-xl text-[#473b47]">Every rupee goes into the event. Nobody in the club is paid.</p>
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {fundUses.map((f, i) => (
              <div
                key={f.title}
                className={`rounded-3xl border-4 border-[#473b47] p-6 ${i === 0 ? "bg-[#e11d48] text-white sm:col-span-2 lg:col-span-1" : "bg-white text-[#473b47]"}`}
              >
                {f.tag && (
                  <span className="mb-4 inline-block rounded-full bg-white px-3 py-1 text-xs font-black uppercase tracking-wide text-[#e11d48]">
                    {f.tag}
                  </span>
                )}
                <h3 className="text-2xl font-black">{f.title}</h3>
                <p className={`mt-2 leading-relaxed ${i === 0 ? "text-white/90" : "text-[#473b47]/80"}`}>{f.text}</p>
              </div>
            ))}
          </div>
          <div className="mt-8 rounded-3xl border-4 border-dashed border-[#473b47]/40 bg-white p-6 text-center">
            <p className="text-lg font-bold text-[#473b47]">
              Not cash? That works too. 🍕 Food, a venue, internet, prizes or hardware — in-kind support is just as welcome.
            </p>
          </div>
        </div>
      </section>

      {/* benefits */}
      <section className="bg-[#473b47] px-6 sm:px-12 py-20 text-white">
        <div className="mx-auto max-w-6xl">
          <div className="mb-12 text-center">
            <h2 className="text-4xl sm:text-5xl font-black">what you get</h2>
            <p className="mx-auto mt-4 max-w-2xl text-xl text-white/80">
              Put your brand in front of Biratnagar&apos;s most motivated young builders — and be part of how they get started.
            </p>
          </div>
          <div className="grid gap-x-10 gap-y-7 md:grid-cols-2">
            {benefits.map((b) => (
              <div key={b.title} className="flex gap-4">
                <Check />
                <div>
                  <h3 className="text-xl font-black">{b.title}</h3>
                  <p className="mt-1 text-white/75 leading-relaxed">{b.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* hack week */}
      <section className="px-6 sm:px-12 py-20">
        <div className="relative mx-auto max-w-5xl overflow-hidden rounded-3xl border-4 border-[#473b47] bg-gradient-to-br from-[#fff1f2] to-white p-8 sm:p-12 shadow-[8px_8px_0_0_#e11d48]">
          <div className="absolute right-6 top-6 max-md:hidden">
            <DraggableSticker src="/stickers/classic/hack-camp.png" alt="" width={130} shadow className="rotate-12" />
          </div>
          <p className="text-sm font-black uppercase tracking-widest text-[#e11d48]">coming up</p>
          <h2 className="mt-2 text-4xl sm:text-5xl font-black text-[#473b47]">Hack Week</h2>
          <p className="mt-4 max-w-2xl text-lg leading-relaxed text-[#473b47]">
            A week of building for students across Biratnagar — workshops for beginners, time to work on real projects, and demos at the end
            where everyone shows what they shipped. Dates will be announced soon.
          </p>
          <p className="mt-4 max-w-2xl text-lg font-bold text-[#473b47]">
            Partners who join early get the most visibility — on the event page, the RSVP form and every announcement.
          </p>
        </div>
      </section>

      {/* how it works */}
      <section className="bg-gradient-to-br from-[#c3e6f3] to-[#abc8f4] px-6 sm:px-12 py-20">
        <div className="mx-auto max-w-6xl">
          <h2 className="mb-12 text-center text-4xl sm:text-5xl font-black text-[#473b47]">how it works</h2>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((s) => (
              <div key={s.n} className="rounded-3xl border-4 border-[#473b47] bg-white p-6">
                <span className="grid size-12 place-items-center rounded-full bg-[#5e6fe5] text-xl font-black text-white">{s.n}</span>
                <h3 className="mt-4 text-xl font-black text-[#473b47]">{s.title}</h3>
                <p className="mt-1 text-[#473b47]/80 leading-relaxed">{s.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* team */}
      <section className="px-6 sm:px-12 py-20">
        <div className="mx-auto max-w-5xl text-center">
          <h2 className="text-4xl sm:text-5xl font-black text-[#473b47]">the team you&apos;ll work with</h2>
          <p className="mx-auto mt-4 max-w-xl text-xl text-[#473b47]">The students who founded and run Everest Hack Club.</p>
          <div className="mt-12 grid grid-cols-2 gap-6 md:grid-cols-4">
            {FOUNDERS.map((f, i) => (
              <div key={f.name} className="flex flex-col items-center">
                <div
                  className="grid size-24 place-items-center rounded-full border-4 border-[#473b47] text-2xl font-black text-white"
                  style={{ background: ["#e11d48", "#5e6fe5", "#f59e0b", "#10b981"][i % 4] }}
                >
                  {f.initials}
                </div>
                <p className="mt-4 text-lg font-black text-[#473b47]">{f.name}</p>
                <p className="text-sm font-medium text-[#473b47]/60">Co-founder</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* contact */}
      <section className="px-6 sm:px-12 pb-24">
        <div className="mx-auto max-w-5xl rounded-3xl bg-[#e11d48] p-10 sm:p-14 text-center text-white">
          <h2 className="text-4xl sm:text-5xl font-black">let&apos;s build this together</h2>
          <p className="mx-auto mt-4 max-w-xl text-xl text-white/90">
            We reply within a day or two. Tell us a bit about your company and how you&apos;d like to help.
          </p>
          <div className="mt-10 flex flex-wrap justify-center gap-4">
            <a href={MAIL} className="flex h-14 items-center rounded-full bg-white px-7 text-lg font-bold text-[#e11d48] transition hover:scale-105">
              ✉️ {CONTACT_EMAIL}
            </a>
            <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer" className="flex h-14 items-center rounded-full border-4 border-white px-7 text-lg font-bold transition hover:scale-105">
              WhatsApp
            </a>
            {LINKEDIN && (
              <a href={LINKEDIN} target="_blank" rel="noopener noreferrer" className="flex h-14 items-center rounded-full border-4 border-white px-7 text-lg font-bold transition hover:scale-105">
                LinkedIn
              </a>
            )}
          </div>
        </div>
        <p className="mt-10 text-center">
          <Link href="/" className="font-bold text-[#473b47] hover:text-[#e11d48]">← Back to home</Link>
        </p>
      </section>
    </div>
  );
}

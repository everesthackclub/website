import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import NavMenu from "../components/NavMenu";
import DraggableSticker from "../components/DraggableSticker";
import { DISCORD_URL } from "../lib/site";
import { CssPlayground, PresenterMode, ReadingProgress, SetupChecklist } from "./interactive";
import AdminProgressEditor from "./AdminProgressEditor";
import { getClubProgress } from "./progress";
import { LAST_STAGE, STAGES } from "./stages";
import {
  BLUE,
  RED,
  TEAL,
  BoxModel,
  Browser,
  BugHunt,
  Challenge,
  Code,
  CurlyArrow,
  Dino,
  DinoFace,
  ExtLink,
  Inline,
  Oops,
  PartHeader,
  PillLink,
  QuestMap,
  Scribble,
  Sparkle,
  Squiggle,
  Stage,
  Step,
  Tip,
} from "./ui";

export const metadata: Metadata = {
  title: "Web Dev Guide",
  description:
    "Missed a workshop? Recap everything Everest Hack Club has covered so far: setting up Git, GitHub and Hackatime, then building your first web page with HTML and CSS.",
  alternates: { canonical: "/guide" },
};

// The page is cached; an admin saving progress revalidates it straight away.
// This is just a safety net in case the database was unreachable at build time.
export const revalidate = 300;

const SLACK_URL = "https://hackclub.com/slack/";

/* ── Waffles project rules (from the Waffles guide) ───────── */
const WAFFLES_RULES = [
  "Original, made recently, no copy-pasting",
  "Something fun and unique",
  "Static: HTML + CSS + JavaScript",
  "Has text, color and an image",
  "2 HTML pages with content",
  "5+ HTML and CSS features on each page",
  "A JavaScript Spread (explained below)",
];

const SETUP_CHECKLIST = [
  "VS Code installed, with Live Server",
  "git --version shows a version number",
  "Git knows your name and email",
  "GitHub account created",
  "Hackatime linked and tracking your time",
];

/** a sticker that floats in from the side on big screens only */
function SideSticker({
  src,
  width,
  className,
  tilt = "rotate-6",
}: {
  src: string;
  width: number;
  className: string;
  tilt?: string;
}) {
  return (
    <div className={`absolute z-10 max-xl:hidden ${className}`}>
      <DraggableSticker src={src} alt="" width={width} shadow className={tilt} />
    </div>
  );
}

/** label above each world-3 stage, relative to where the club is */
function whenLabel(stage: number, at: number) {
  if (at >= stage) return "covered ✓";
  if (stage === at + 1) return "next session";
  if (stage === LAST_STAGE) return "final boss";
  if (stage === at + 2) return "after that";
  return "then";
}

function Part3Header({ at }: { at: number }) {
  const allDone = at >= LAST_STAGE;
  const someDone = at >= 2;
  return (
    <div data-slide className="mb-14 scroll-mt-24 text-center text-[#473b47]/70">
      <div className="mx-auto mb-4 grid size-24 place-items-center rounded-full border-4 border-dashed border-[#473b47]/40 bg-white text-5xl">
        {allDone ? "🏆" : someDone ? "🔓" : "🔒"}
      </div>
      <span className="inline-block rounded-full border-4 border-dashed border-[#473b47]/40 px-4 py-1.5 text-sm font-black uppercase">
        world 3 · {allDone ? "all unlocked" : "coming up next"}
      </span>
      <h2 className="mt-5 text-5xl font-black sm:text-7xl">{allDone ? "the full quest" : "what’s ahead"}</h2>
      <p className="mx-auto mt-5 max-w-2xl text-xl">
        {allDone ? (
          <>Every level is unlocked: the club has covered all of it. Go build something awesome! 🧇</>
        ) : (
          <>
            {someDone
              ? "Levels in colour have been covered in workshops. The greyed-out ones are still locked."
              : "These levels are still locked: we haven’t covered them in workshops yet."}{" "}
            Want to get ahead? Everything is written out step by step.{" "}
            <strong>Hover or tap a locked level to peek inside.</strong> 👀
          </>
        )}
      </p>
    </div>
  );
}

/** the "we are here" bookmark, placed right after the last stage the club covered */
function ProgressBookmark({ at }: { at: number }) {
  const covered = STAGES.slice(0, at + 1);
  return (
    <div id="progress" data-slide className="relative mt-28 scroll-mt-24" aria-label="Club progress bookmark">
      {/* the "page edge" the bookmark sticks out of */}
      <div className="absolute inset-x-0 top-0 border-t-4 border-dashed border-[#e11d48]" aria-hidden />
      <p
        className="absolute -top-4 right-0 rounded-full bg-[#e11d48] px-3 py-0.5 text-sm font-black text-white"
        aria-hidden
      >
        ✂ we are here
      </p>

      <div className="flex items-start gap-4 sm:gap-8">
        {/* ribbon */}
        <div
          className="-mt-1 flex h-64 w-16 flex-none flex-col items-center gap-3 bg-[#e11d48] pt-4 text-white sm:w-20"
          style={{ clipPath: "polygon(0 0, 100% 0, 100% 100%, 50% 80%, 0 100%)" }}
          aria-hidden
        >
          <span className="text-2xl">📍</span>
          <span className="text-xs font-black uppercase tracking-widest [writing-mode:vertical-rl]">we are here</span>
        </div>

        {/* note */}
        <div className="relative mt-8 flex-1 -rotate-1 rounded-3xl border-4 border-[#473b47] bg-white p-6 shadow-[8px_8px_0px_0px_#e11d48] sm:p-8">
          <div className="absolute -bottom-10 -right-8 max-sm:hidden">
            <DraggableSticker
              src="/stickers/classic/orphmoji-yippee.png"
              alt=""
              width={110}
              shadow
              className="rotate-12"
            />
          </div>
          <p className="text-sm font-black uppercase tracking-wider text-[#e11d48]">club progress</p>
          <p className="mt-1 text-3xl font-black text-[#473b47] sm:text-4xl">done up to here! 🎉</p>
          <p className="mt-3 text-lg text-[#473b47]">
            Everything above has been covered in club workshops. If you can do all of it, you’re caught up and ready for
            the next session.
          </p>
          <div className="mt-6 grid gap-6 sm:grid-cols-2">
            {covered.map((stage) => (
              <div key={stage.key}>
                <p className="mb-2 text-sm font-black uppercase tracking-wider" style={{ color: stage.color }}>
                  {stage.icon} {stage.label}
                </p>
                <ul className="space-y-2 text-[#473b47]">
                  {stage.covered.map((item) => (
                    <li key={item} className="flex items-center gap-2 font-bold">
                      <span
                        className="grid size-6 flex-none place-items-center rounded-full border-2 border-[#473b47] text-sm text-white"
                        style={{ background: stage.color }}
                      >
                        ✓
                      </span>
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ── Page ───────────────────────────────────────────────────── */

export default async function GuidePage() {
  const progress = await getClubProgress();
  const at = progress.coveredThrough;

  return (
    <div className="min-h-screen bg-grid">
      <ReadingProgress />
      <PresenterMode />
      <AdminProgressEditor
        coveredThrough={at}
        updatedBy={progress.updatedBy}
        updatedAt={progress.updatedAt?.toISOString() ?? null}
      />

      {/* Top Bar */}
      <Image
        src="/topbar-everest.svg"
        alt=""
        role="presentation"
        width={1920}
        height={80}
        className="h-auto w-full"
        priority
      />

      {/* ── HERO ──────────────────────────────────────────────── */}
      <header className="bg-grid relative overflow-x-clip">
        <NavMenu />

        {/* stickers & doodles */}
        <div className="absolute right-10 top-24 z-10 max-md:hidden lg:right-24">
          <DraggableSticker src="/stickers/classic/macintosh.png" alt="" width={130} shadow className="rotate-6" />
        </div>
        <div className="absolute right-56 top-60 z-10 max-lg:hidden">
          <DraggableSticker
            src="/stickers/classic/orphmoji-yippee.png"
            alt=""
            width={110}
            shadow
            className="-rotate-12"
          />
        </div>
        <div className="absolute right-16 top-[22rem] z-10 max-lg:hidden">
          <DraggableSticker src="/stickers/classic/burst.png" alt="" width={90} shadow className="rotate-12" />
        </div>
        <Sparkle className="absolute left-[46%] top-28 size-10 animate-float max-md:hidden" />
        <Sparkle color={TEAL} className="absolute right-[30%] top-16 size-7 animate-float max-md:hidden" />
        <Squiggle className="absolute right-[40%] top-[19rem] w-20 rotate-12 max-lg:hidden" color={BLUE} />

        <div className="relative mx-auto max-w-6xl px-6 pb-16 pt-12 sm:px-12">
          <p className="mb-4 inline-flex -rotate-2 items-center gap-2 rounded-full border-4 border-[#473b47] bg-[#ffd166] px-4 py-1 text-sm font-black uppercase tracking-wider text-[#473b47] shadow-[3px_3px_0px_0px_#473b47]">
            ✨ everest hack club · workshop recap
          </p>
          <h1 className="mb-8 text-6xl font-black leading-[0.95] sm:text-8xl">
            <span className="block text-[#473b47]">web dev</span>
            <span className="relative inline-block text-[#e11d48]">
              recap guide
              <Scribble color={BLUE} className="absolute -bottom-4 left-0 h-5 w-full" />
            </span>
          </h1>

          {/* Orpheus speech bubble */}
          <div className="flex max-w-2xl items-start gap-4">
            <DinoFace className="size-20 flex-none -rotate-6 animate-float" />
            <div className="relative rounded-3xl border-4 border-[#473b47] bg-white p-5 text-xl text-[#473b47] shadow-[5px_5px_0px_0px_#473b47]">
              <span
                className="absolute -left-[15px] top-6 size-6 rotate-45 border-b-4 border-l-4 border-[#473b47] bg-white"
                aria-hidden
              />
              <p className="relative">
                <strong>Missed a workshop, or just joined?</strong> No worries, I got you. Everything the club has
                covered so far is on this page. Go top to bottom and you’ll be caught up by the next session. 🦕
              </p>
            </div>
          </div>

          {/* Quick jump links */}
          <nav aria-label="Guide sections" className="mt-10 flex flex-wrap items-center gap-3">
            <PillLink href="#setup" color={TEAL}>
              🛠️ world 1: setup
            </PillLink>
            <PillLink href="#html-css" color={BLUE}>
              📄 world 2: html &amp; css
            </PillLink>
            <PillLink href="#coming-up" color="" dashed>
              🔒 world 3: coming up
            </PillLink>
            <PillLink href="#progress" color={RED}>
              📍 jump to where we are
            </PillLink>
          </nav>

          <QuestMap coveredThrough={at} />

          <p className="mt-6 hidden items-center gap-2 text-[#473b47]/70 md:flex">
            <CurlyArrow className="w-14 -scale-y-100" />
            <span>
              Teaching this? Press{" "}
              <kbd className="rounded-md border-2 border-[#473b47] bg-white px-1.5 font-black text-[#473b47]">P</kbd>{" "}
              for <strong>present mode</strong>: big text, and the arrow keys step through the guide.
            </span>
          </p>
        </div>
      </header>

      {/* ── PART 1: SETUP ─────────────────────────────────────── */}
      <section
        id="setup"
        className="relative scroll-mt-8 overflow-x-clip border-y-4 border-[#473b47] bg-gradient-to-br from-[#c3e6f3] to-[#abc8f4] px-6 py-24 sm:px-12"
      >
        <SideSticker
          src="/stickers/classic/horizon-computer.png"
          width={150}
          className="left-10 top-24"
          tilt="-rotate-6"
        />
        <SideSticker src="/stickers/classic/orpheus-boba.png" width={100} className="right-12 top-[40rem]" />
        <SideSticker src="/stickers/classic/hcb.png" width={100} className="left-14 top-[85rem]" tilt="rotate-12" />

        <div className="mx-auto max-w-4xl">
          <PartHeader
            world={1}
            part="installation & setup"
            title="get your tools ready"
            blurb="You only do this once. When it’s done, your computer is ready for every workshop after this. Think of it as picking up your gear before the adventure. 🎒"
            color={TEAL}
          />

          <div className="flex flex-col gap-10">
            <Step n={1} title="install a code editor" color={TEAL} emoji="🧑‍💻">
              <p>
                A code editor is where you write your code. We use <strong>Visual Studio Code</strong> (VS Code).
                Download it from <ExtLink href="https://code.visualstudio.com/">code.visualstudio.com</ExtLink> and
                install it like any other app.
              </p>
              <p>
                Then add the <strong>Live Server</strong> extension, so you can see your website while you build it:
              </p>
              <ol className="list-decimal space-y-1 pl-6">
                <li>
                  Click the <strong>Extensions</strong> icon on the left side of VS Code.
                </li>
                <li>
                  Search for <Inline>Live Server</Inline> and click <strong>Install</strong>.
                </li>
              </ol>
            </Step>

            <Step n={2} title="install git" color={TEAL} emoji="💾">
              <p>
                Git saves the history of your code, like <strong>save points in a game</strong>. It’s also how your code
                gets to GitHub.
              </p>
              <ol className="list-decimal space-y-1 pl-6">
                <li>
                  Download Git from <ExtLink href="https://git-scm.com/downloads">git-scm.com/downloads</ExtLink> and
                  install it. The default options are fine, just keep clicking <strong>Next</strong>.
                </li>
                <li>
                  In VS Code, open a terminal: <strong>Terminal → New Terminal</strong>.
                </li>
                <li>Check that it worked. You should see a version number:</li>
              </ol>
              <Code file="terminal">{`git --version`}</Code>
              <Oops title="it says “command not found”?">
                Close VS Code completely and open it again. The terminal only notices new programs after a restart.
              </Oops>
              <p>Now tell Git who you are. Use the same email you use (or will use) for GitHub:</p>
              <Code file="terminal">{`git config --global user.name "Your Name"
git config --global user.email "you@example.com"`}</Code>
            </Step>

            <Step n={3} title="make a github account" color={TEAL} emoji="🐙">
              <p>
                GitHub is where your code lives online, and where your website will be published later. Sign up at{" "}
                <ExtLink href="https://github.com/signup">github.com/signup</ExtLink>.
              </p>
              <Tip>
                Pick your username carefully. Your website’s address will be <Inline>username.github.io</Inline>, so
                choose something you’re happy to share.
              </Tip>
            </Step>

            <Step n={4} title="link hackatime" color={TEAL} emoji="⏱️">
              <p>
                Hackatime counts how long you spend coding. Hack Club programs use it to see the hours you put into your
                projects, so set it up before you start building.
              </p>
              <ol className="list-decimal space-y-1 pl-6">
                <li>
                  Join the Hack Club Slack at <ExtLink href={SLACK_URL}>hack.club/slack</ExtLink>. It’s a community full
                  of other teenage Hack Clubbers.
                </li>
                <li>
                  Go to <ExtLink href="https://hackatime.hackclub.com/">hackatime.hackclub.com</ExtLink> and sign in
                  with your Slack account.
                </li>
                <li>
                  Follow the setup steps on the site. It gives you a command to run in your terminal and asks you to
                  install the <strong>WakaTime</strong> extension in VS Code.
                </li>
                <li>
                  Write some code for a few minutes, then check your Hackatime dashboard. Your time should show up.
                </li>
              </ol>
            </Step>
          </div>

          <SetupChecklist items={SETUP_CHECKLIST} />
          {at === 0 && <ProgressBookmark at={at} />}
        </div>
      </section>

      {/* ── PART 2: HTML & CSS ────────────────────────────────── */}
      <section id="html-css" className="relative scroll-mt-8 overflow-x-clip bg-white px-6 py-24 sm:px-12">
        <SideSticker src="/stickers/ren/haxmas-raccoon.png" width={140} className="right-10 top-20" tilt="rotate-6" />
        <SideSticker
          src="/stickers/classic/progress.png"
          width={90}
          className="left-12 top-[70rem]"
          tilt="-rotate-12"
        />
        <SideSticker src="/stickers/classic/juice.png" width={100} className="right-14 top-[150rem]" />
        <SideSticker
          src="/stickers/classic/orpheus-skateboarding.png"
          width={130}
          className="left-8 top-[230rem]"
          tilt="-rotate-6"
        />

        <div className="mx-auto max-w-4xl">
          <PartHeader
            world={2}
            part="html & css"
            title="build your first page"
            blurb="Every website is made of two main things. Here’s what they are, then we build one step by step."
            color={BLUE}
          />

          {/* HTML vs CSS */}
          <div data-slide className="mb-16 grid scroll-mt-24 gap-6 md:grid-cols-2">
            <div className="relative -rotate-1 rounded-3xl border-4 border-[#473b47] bg-[#fff1f3] p-6 shadow-[8px_8px_0px_0px_#473b47] transition hover:rotate-0">
              <span className="absolute -right-3 -top-5 text-5xl" aria-hidden>
                🦴
              </span>
              <p className="text-5xl font-black text-[#e11d48]">HTML</p>
              <p className="mt-1 font-bold text-[#473b47]">a markup language</p>
              <p className="mt-3 text-lg text-[#473b47]">
                Creates the <strong>structure</strong> and adds the <strong>content</strong> of a webpage: headings,
                text, images.
              </p>
              <p className="mt-4 inline-block rounded-full bg-white px-3 py-1 text-sm font-bold text-[#473b47]">
                think of it as the skeleton 💀
              </p>
            </div>
            <div className="relative rotate-1 rounded-3xl border-4 border-[#473b47] bg-[#eef0ff] p-6 shadow-[8px_8px_0px_0px_#473b47] transition hover:rotate-0">
              <span className="absolute -right-3 -top-5 text-5xl" aria-hidden>
                👕
              </span>
              <p className="text-5xl font-black text-[#5e6fe5]">CSS</p>
              <p className="mt-1 font-bold text-[#473b47]">a stylesheet language</p>
              <p className="mt-3 text-lg text-[#473b47]">
                Makes a webpage <strong>look awesome</strong>: colors, fonts, sizes, and where things go.
              </p>
              <p className="mt-4 inline-block rounded-full bg-white px-3 py-1 text-sm font-bold text-[#473b47]">
                think of it as the clothes 😎
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-10">
            <Step muted={at < 1} n={1} title="make your first html file" color={BLUE} emoji="📄">
              <ol className="list-decimal space-y-1 pl-6">
                <li>
                  Make a new folder for your website, for example <Inline>my-website</Inline>.
                </li>
                <li>
                  In VS Code, go to <strong>File → Open Folder</strong> and open it.
                </li>
                <li>
                  Click the <strong>New File</strong> button and name it <Inline>index.html</Inline>.
                </li>
              </ol>
              <p>Type this in. Every HTML page starts like this:</p>
              <Code file="index.html">{`<!DOCTYPE html>
<html>
  <head>
  </head>
  <body>
  </body>
</html>`}</Code>
              <ul className="list-disc space-y-1 pl-6">
                <li>
                  <Inline>{"<!DOCTYPE html>"}</Inline> tells the browser “this is an HTML page”.
                </li>
                <li>
                  <Inline>{"<head>"}</Inline> holds information <em>about</em> the page. You don’t see it on screen.
                </li>
                <li>
                  <Inline>{"<body>"}</Inline> holds everything you <em>do</em> see on the page.
                </li>
              </ul>
              <Tip title="type it, don’t paste it">
                Typing the code yourself is how you remember it. Copy-pasting skips the learning.
              </Tip>
            </Step>

            <Step muted={at < 1} n={2} title="see it in your browser" color={BLUE} emoji="👀">
              <p>
                Click <strong>Go Live</strong> in the bottom-right corner of VS Code (that’s the Live Server you
                installed). Your page opens in the browser.
              </p>
              <Browser className="grid min-h-36 place-items-center">
                <p className="text-sm italic text-[#473b47]/40">( totally blank… and that’s fine! )</p>
              </Browser>
              <p>
                Every time you change something, save with <Inline>Ctrl + S</Inline> (<Inline>Cmd + S</Inline> on a Mac)
                and the page updates by itself. ✨
              </p>
            </Step>

            <Step muted={at < 1} n={3} title="add some text" color={BLUE} emoji="✍️">
              <p>
                Inside <Inline>{"<body>"}</Inline>, use <Inline>{"<h1>"}</Inline> for a big heading and{" "}
                <Inline>{"<p>"}</Inline> for each paragraph:
              </p>
              <Code file="index.html">{`<body>
  <h1>Prophet Orpheus</h1>
  <p>Coder Dino</p>
  <p>Will code for food</p>
</body>`}</Code>
              <Browser style={{ fontFamily: "'Times New Roman', serif", color: "black" }}>
                <p className="text-4xl font-bold">Prophet Orpheus</p>
                <p className="mt-4">Coder Dino</p>
                <p className="mt-4">Will code for food</p>
              </Browser>
              <p>
                Most tags come in pairs: an opening tag <Inline>{"<p>"}</Inline> and a closing tag{" "}
                <Inline>{"</p>"}</Inline> with a slash. Your content goes between them, like a sandwich 🥪.
              </p>
              <Oops>
                Pressing Enter a few times in HTML does <strong>not</strong> add space on the page. Put each paragraph
                in its own <Inline>{"<p>"}</Inline> tag instead.
              </Oops>
            </Step>

            <Step muted={at < 1} n={4} title="add an image" color={BLUE} emoji="🖼️">
              <p>
                Use the <Inline>{"<img>"}</Inline> tag. The <Inline>src</Inline> says where the image is, and{" "}
                <Inline>alt</Inline> describes it for people who can’t see it.
              </p>
              <p>
                <strong>Option A, an image from the internet:</strong> right-click an image online, choose{" "}
                <strong>Copy image address</strong>, and paste it into <Inline>src</Inline>:
              </p>
              <Code file="index.html">{`<img
  src="https://github.com/hackclub/dinosaurs/raw/main/smart_dinosaur_docs.png"
  alt="Orpheus the dinosaur"
/>`}</Code>
              <p>
                <strong>Option B, your own image:</strong> put the picture in your website folder, then use its file
                name:
              </p>
              <Code file="index.html">{`<img src="me.jpg" alt="A photo of me" />`}</Code>
              <Browser style={{ fontFamily: "'Times New Roman', serif", color: "black" }}>
                <Dino width={260} />
                <p className="text-4xl font-bold">Prophet Orpheus</p>
                <p className="mt-4">Coder Dino</p>
              </Browser>
              <p className="text-base text-[#473b47]/70">
                Whoa, that’s huge! Don’t worry, we’ll shrink it with CSS in a minute.
              </p>
              <Tip>
                <Inline>{"<img>"}</Inline> has no closing tag. It doesn’t wrap any content, it just shows the picture.
              </Tip>
            </Step>

            <Challenge>
              Add a <Inline>{"<p>"}</Inline> about your favourite food, and an <Inline>{"<h2>"}</Inline> heading above
              it. Then swap the dino for a picture <em>you</em> like. 🍕
            </Challenge>

            <Step muted={at < 1} n={5} title="make a css file and link it" color={BLUE} emoji="🔗">
              <p>
                Create a second file in the same folder called <Inline>style.css</Inline>. Your folder now looks like
                this:
              </p>
              <Code file="my-website/">{`my-website/
├── index.html
├── style.css
└── me.jpg      (if you used your own image)`}</Code>
              <p>
                Then connect them. Inside the <Inline>{"<head>"}</Inline> of <Inline>index.html</Inline>, add this line:
              </p>
              <Code file="index.html">{`<head>
  <link rel="stylesheet" href="style.css" />
</head>`}</Code>
              <Oops title="remember to link the css file!">
                This is the <strong>#1 most common mistake</strong>. If your styles do nothing at all, check this line
                first, and make sure the file name is spelled exactly the same.
              </Oops>
            </Step>

            <Step muted={at < 1} n={6} title="how css works: image size and centering" color={BLUE} emoji="📏">
              <p>
                A CSS rule picks something on the page (the <strong>selector</strong>), then lists what to change inside
                curly braces:
              </p>
              {/* anatomy of a css rule */}
              <div className="my-5 rounded-2xl border-4 border-dashed border-[#473b47]/30 bg-[#f3faff] p-5">
                <div className="mx-auto w-fit font-mono text-2xl leading-loose sm:text-3xl">
                  <span className="rounded-lg bg-[#ffd166] px-2 font-bold">img</span> {"{"}
                  <br />
                  &nbsp;&nbsp;<span className="rounded-lg bg-[#74c0fc]/60 px-2">width</span>:{" "}
                  <span className="rounded-lg bg-[#ffa94d]/60 px-2">200px</span>
                  <span className="rounded-lg bg-[#e11d48] px-1.5 text-white">;</span>
                  <br />
                  {"}"}
                </div>
                <div className="mt-4 flex flex-wrap justify-center gap-2 text-sm font-black">
                  <span className="rounded-full bg-[#ffd166] px-3 py-1">selector: what to style</span>
                  <span className="rounded-full bg-[#74c0fc]/60 px-3 py-1">property: what to change</span>
                  <span className="rounded-full bg-[#ffa94d]/60 px-3 py-1">value: change it to this</span>
                  <span className="rounded-full bg-[#e11d48] px-3 py-1 text-white">; ends the line</span>
                </div>
              </div>
              <p>
                For example, set the image’s size with <Inline>width</Inline> and center everything on the page with{" "}
                <Inline>text-align</Inline>:
              </p>
              <Code file="style.css">{`img {
  width: 200px;
}

body {
  text-align: center;
}`}</Code>
              <Oops title="don’t forget the ;">
                Every line ends with a semicolon <Inline>;</Inline>. Forgetting it is the second most common mistake.
              </Oops>
            </Step>

            <Step muted={at < 1} n={7} title="change the background and text color" color={BLUE} emoji="🎨">
              <p>
                Add <Inline>background</Inline> and <Inline>color</Inline> to your <Inline>body</Inline> rule:
              </p>
              <Code file="style.css">{`body {
  text-align: center;
  background: azure;
  color: purple;
}`}</Code>
              <ul className="list-disc space-y-1 pl-6">
                <li>
                  <Inline>background</Inline> changes the page color. <Inline>color</Inline> changes the text color.
                </li>
                <li>
                  It’s spelled <Inline>color</Inline>, the American way, with no “u”. <Inline>colour</Inline> won’t
                  work.
                </li>
                <li>
                  You can use color names (<Inline>azure</Inline>, <Inline>tomato</Inline>) or hex codes like{" "}
                  <Inline>#e11d48</Inline>. See all the names at{" "}
                  <ExtLink href="https://www.w3schools.com/colors/colors_names.asp">W3Schools</ExtLink>.
                </li>
              </ul>
              <Tip>Pick colors that are easy to read together. Dark text on a light background is the safe choice.</Tip>
            </Step>

            <Step muted={at < 1} n={8} title="change the font" color={BLUE} emoji="🔤">
              <p>
                Add <Inline>font-family</Inline> to the <Inline>body</Inline> rule:
              </p>
              <Code file="style.css">{`body {
  text-align: center;
  font-family: 'Arial', sans-serif;
  background: azure;
  color: purple;
}`}</Code>
              <p>
                The second name, <Inline>sans-serif</Inline>, is a backup the browser uses if it can’t find the first
                font.
              </p>
              <Tip title="want a fancier font?">
                Go to <ExtLink href="https://fonts.google.com/">fonts.google.com</ExtLink>, pick a font and click{" "}
                <strong>Get font → Get embed code</strong>. Paste the <Inline>{"<link>"}</Inline> it gives you into your{" "}
                <Inline>{"<head>"}</Inline>, then use the font’s name in <Inline>font-family</Inline>, like{" "}
                <Inline>{"font-family: 'Poppins', sans-serif;"}</Inline>
              </Tip>
            </Step>

            {/* playground */}
            <div data-slide className="scroll-mt-24">
              <div className="text-center">
                <p className="inline-block -rotate-1 rounded-xl bg-[#473b47] px-4 py-1 text-sm font-black uppercase tracking-widest text-white">
                  mess around time
                </p>
                <h3 className="mt-3 text-4xl font-black text-[#473b47]">try steps 6–8 live 👇</h3>
                <p className="mt-2 text-lg text-[#473b47]">
                  Click the colors and fonts. The CSS on the right changes as you go: that’s exactly what you’d type.
                </p>
              </div>
              <CssPlayground />
            </div>

            <Challenge color="#c3f0e6">
              Make your page <em>yours</em>: pick your own background, text color and a Google Font. Bonus points for
              the most chaotic color combo that’s still readable. 🌈
            </Challenge>

            {/* bug hunt */}
            <div data-slide className="scroll-mt-24">
              <div className="mb-6 text-center">
                <p className="text-6xl" aria-hidden>
                  🐛
                </p>
                <h3 className="mt-2 text-4xl font-black text-[#473b47]">bug hunt!</h3>
                <p className="mt-2 text-lg text-[#473b47]">Each of these is broken. Can you spot why before you tap?</p>
              </div>
              <div className="grid gap-6 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <BugHunt
                    file="index.html"
                    code={`<head>
  <link rel="stylesheet" href="styles.css" />
</head>`}
                    answer={
                      <>
                        The file is called <Inline>style.css</Inline>, not <Inline>styles.css</Inline>. One extra “s”
                        and the CSS never loads.
                      </>
                    }
                  />
                </div>
                <BugHunt
                  file="style.css"
                  code={`body {
  background: azure
  color: purple;
}`}
                  answer={
                    <>
                      Missing <Inline>;</Inline> after <Inline>azure</Inline>, so the browser gets confused and skips
                      both lines.
                    </>
                  }
                />
                <BugHunt
                  file="style.css"
                  code={`body {
  colour: purple;
}`}
                  answer={
                    <>
                      CSS only speaks American: it’s <Inline>color</Inline>, no “u”.
                    </>
                  }
                />
              </div>
            </div>

            {/* Full result */}
            <div data-slide className="scroll-mt-24 rounded-3xl border-4 border-[#473b47] bg-[#f3faff] p-6 sm:p-8">
              <p className="text-3xl font-black text-[#473b47]">🏁 your files should now look like this</p>
              <p className="mt-2 text-lg text-[#473b47]">
                If something looks wrong, compare your code with these line by line.
              </p>
              <Code file="index.html">{`<!DOCTYPE html>
<html>
  <head>
    <link rel="stylesheet" href="style.css" />
  </head>
  <body>
    <img
      src="https://github.com/hackclub/dinosaurs/raw/main/smart_dinosaur_docs.png"
      alt="Orpheus the dinosaur"
    />
    <h1>Prophet Orpheus</h1>
    <p>Coder Dino</p>
    <p>Will code for food</p>
  </body>
</html>`}</Code>
              <div className="grid items-start gap-x-6 md:grid-cols-2">
                <Code file="style.css">{`img {
  width: 200px;
}

body {
  text-align: center;
  font-family: 'Arial', sans-serif;
  background: azure;
  color: purple;
}`}</Code>
                <Browser
                  className="text-center"
                  style={{ background: "azure", color: "purple", fontFamily: "'Arial', sans-serif" }}
                >
                  <Dino width={130} />
                  <p className="text-3xl font-bold">Prophet Orpheus</p>
                  <p className="mt-2">Coder Dino</p>
                  <p className="mt-2">Will code for food</p>
                </Browser>
              </div>
            </div>
          </div>

          {at === 1 && <ProgressBookmark at={at} />}
        </div>
      </section>

      {/* ── PART 3: COMING UP (greyed out, full instructions for curious students) ── */}
      <section
        id="coming-up"
        className="relative scroll-mt-8 overflow-x-clip border-t-4 border-dashed border-[#473b47]/30 bg-[#f4f4f5] px-6 py-24 sm:px-12"
      >
        <SideSticker src="/stickers/ren/moonshot-orph.png" width={110} className="right-12 top-24 opacity-80" />
        <SideSticker src="/stickers/classic/ship.png" width={130} className="left-10 top-[300rem]" tilt="-rotate-6" />

        <div className="mx-auto max-w-4xl">
          <Part3Header at={at} />

          <div className="flex flex-col gap-10">
            {/* ── More CSS ── */}
            <Stage when={whenLabel(2, at)} done={at >= 2} title="more css" emoji="📦" />

            <Step muted={at < 2} n={1} title="group things with a div" color={BLUE} emoji="📦">
              <p>
                A <Inline>{"<div>"}</Inline> is an invisible box that groups other elements together. On its own it
                doesn’t change how anything looks, but once things are grouped you can style the whole group at once.
              </p>
              <Code file="index.html">{`<div>
  <h1>Prophet Orpheus</h1>
  <p>Coder Dino</p>
</div>

<div>
  <h2>My projects</h2>
  <p>A website about dinosaurs</p>
</div>`}</Code>
              <Tip>
                Think of a div like a cardboard box: you put things inside it so you can move and decorate them
                together.
              </Tip>
            </Step>

            <Step muted={at < 2} n={2} title="class and id" color={BLUE} emoji="🏷️">
              <p>
                Styling <Inline>div</Inline> would change <em>every</em> div on the page. To style just some of them,
                give them a name:
              </p>
              <ul className="list-disc space-y-1 pl-6">
                <li>
                  <Inline>class</Inline> is a name you can use on <strong>many</strong> elements.
                </li>
                <li>
                  <Inline>id</Inline> is a name for <strong>one</strong> element only. Each id is used once per page.
                </li>
              </ul>
              <Code file="index.html">{`<div class="card">
  <h1 id="name">Prophet Orpheus</h1>
  <p>Coder Dino</p>
</div>

<div class="card">
  <h2>My projects</h2>
  <p>A website about dinosaurs</p>
</div>`}</Code>
              <p>
                In CSS, a class starts with a dot <Inline>.</Inline> and an id starts with a hash <Inline>#</Inline>:
              </p>
              <Code file="style.css">{`.card {
  background: white;
}

#name {
  color: tomato;
}`}</Code>
              <Tip>
                Names can’t have spaces. Use dashes instead, like <Inline>class=&quot;project-card&quot;</Inline>.
              </Tip>
            </Step>

            <Step muted={at < 2} n={3} title="padding: space inside" color={BLUE} emoji="🫧">
              <p>
                <Inline>padding</Inline> adds space <strong>inside</strong> a box, between its edge and its content. It
                stops your text from touching the edges.
              </p>
              <Code file="style.css">{`.card {
  background: white;
  padding: 20px;
}`}</Code>
              <p>You can also set each side on its own:</p>
              <Code file="style.css">{`.card {
  padding: 10px 20px;   /* 10px top and bottom, 20px left and right */
  padding-top: 30px;    /* just the top */
}`}</Code>
            </Step>

            <Step muted={at < 2} n={4} title="margin: space outside" color={BLUE} emoji="↔️">
              <p>
                <Inline>margin</Inline> adds space <strong>outside</strong> a box, pushing other boxes away from it.
              </p>
              <Code file="style.css">{`.card {
  margin: 20px;
}`}</Code>
              <p>
                A neat trick: give a box a width and set its left and right margin to <Inline>auto</Inline>. The browser
                splits the leftover space evenly, so the box sits in the middle of the page.
              </p>
              <Code file="style.css">{`.card {
  width: 300px;
  margin: 20px auto;   /* 20px top and bottom, centered left and right */
}`}</Code>
              <p>
                Every box on a web page is built like this. Add a <Inline>border</Inline> to see where padding ends and
                margin begins:
              </p>
              <BoxModel />
              <Code file="style.css">{`.card {
  border: 3px solid purple;
  border-radius: 12px;   /* rounded corners */
}`}</Code>
              <Tip title="easy way to remember">
                <strong>Padding</strong> is the bubble wrap inside the box. <strong>Margin</strong> is the gap between
                boxes on the shelf.
              </Tip>
            </Step>

            <Step muted={at < 2} n={5} title="put it together: a profile card" color={BLUE} emoji="🪪">
              <p>Everything from this session in one small page:</p>
              <Code file="index.html">{`<!DOCTYPE html>
<html>
  <head>
    <link rel="stylesheet" href="style.css" />
  </head>
  <body>
    <div class="card">
      <img
        src="https://github.com/hackclub/dinosaurs/raw/main/smart_dinosaur_docs.png"
        alt="Orpheus the dinosaur"
      />
      <h1 id="name">Prophet Orpheus</h1>
      <p>Coder Dino</p>
    </div>
  </body>
</html>`}</Code>
              <Code file="style.css">{`body {
  text-align: center;
  font-family: 'Arial', sans-serif;
  background: azure;
}

img {
  width: 200px;
}

.card {
  width: 300px;
  margin: 40px auto;
  padding: 20px;
  background: white;
  border: 3px solid purple;
  border-radius: 12px;
}

#name {
  color: purple;
}`}</Code>
              <Browser style={{ background: "azure", fontFamily: "'Arial', sans-serif" }} className="text-center">
                <div className="mx-auto w-[300px] max-w-full rounded-xl border-[3px] border-solid border-purple-700 bg-white p-5">
                  <Dino width={160} />
                  <p className="text-3xl font-bold text-purple-700">Prophet Orpheus</p>
                  <p className="mt-2 text-black">Coder Dino</p>
                </div>
              </Browser>
            </Step>

            {at === 2 && <ProgressBookmark at={at} />}

            {/* ── JavaScript ── */}
            <Stage when={whenLabel(3, at)} done={at >= 3} title="javascript basics" emoji="⚡" />

            <Step muted={at < 3} n={6} title="what javascript is, and adding it" color={RED} emoji="⚡">
              <p>
                HTML builds the page and CSS makes it look good. <strong>JavaScript</strong> makes it{" "}
                <strong>do things</strong>: react to clicks, change text, show messages, run timers.
              </p>
              <p>
                <strong>Option A:</strong> write it straight inside your HTML with a <Inline>{"<script>"}</Inline> tag:
              </p>
              <Code file="index.html">{`<script>
  alert("Hello!");
</script>`}</Code>
              <p>
                <strong>Option B (better):</strong> make a file called <Inline>script.js</Inline> and link it, just like
                you linked your CSS file. Put the line right before <Inline>{"</body>"}</Inline>, so the page loads
                before the script runs:
              </p>
              <Code file="index.html">{`  <script src="script.js"></script>
</body>`}</Code>
            </Step>

            <Step muted={at < 3} n={7} title="variables and data types" color={RED} emoji="🧺">
              <p>
                A <strong>variable</strong> stores information, like text or numbers, so you can use it later.
              </p>
              <Code file="script.js">{`let color = "purple";   // let: can change later
const pi = 3.14;        // const: stays fixed

color = "azure";        // fine
pi = 3;                 // error! const can't change`}</Code>
              <p>The common kinds of values:</p>
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left text-base">
                  <thead>
                    <tr className="border-b-4 border-[#473b47]/20">
                      <th className="py-2 pr-4">type</th>
                      <th className="py-2 pr-4">what it means</th>
                      <th className="py-2">example</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[
                      ["string", "Text, always in quotes", '"Orpheus"'],
                      ["number", "Just numbers, no quotes", "17"],
                      ["boolean", "Yes/no, on/off", "true, false"],
                      ["array", "A list of things", '["html", "css", "js"]'],
                      ["object", "Grouped info with keys", '{ name: "Orpheus", age: 17 }'],
                    ].map(([type, meaning, example]) => (
                      <tr key={type} className="border-b-2 border-[#473b47]/10">
                        <td className="py-2 pr-4 font-bold">{type}</td>
                        <td className="py-2 pr-4">{meaning}</td>
                        <td className="py-2">
                          <Inline>{example}</Inline>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Step>

            <Step muted={at < 3} n={8} title="functions and console.log()" color={RED} emoji="🍳">
              <p>
                A <strong>function</strong> is a block of code that does a task. Think of it like a recipe: you write it
                once, and the steps run every time you <em>call</em> it.
              </p>
              <Code file="script.js">{`function greetUser() {
  console.log("Hello, hacker!");
}

greetUser();   // call it: this runs the steps`}</Code>
              <p>
                <Inline>console.log()</Inline> prints a message to your browser’s <strong>developer console</strong>.
                Press <Inline>F12</Inline> and open the <strong>Console</strong> tab to see{" "}
                <Inline>Hello, hacker!</Inline>.
              </p>
              <Tip>Functions don’t run on their own. Nothing happens until you call them.</Tip>
            </Step>

            <Step muted={at < 3} n={9} title="conditionals: if and else" color={RED} emoji="🔀">
              <p>Conditionals let your code choose what to do depending on the situation.</p>
              <Code file="script.js">{`let answer = "yes";

if (answer === "yes") {
  console.log("Let's build!");    // runs if it's true
} else {
  console.log("Maybe later");     // runs if it's not
}`}</Code>
              <p>
                <Inline>===</Inline> checks if two things are equal. A single <Inline>=</Inline> is different: it puts a
                value into a variable.
              </p>
            </Step>

            <Step muted={at < 3} n={10} title="loops" color={RED} emoji="🔁">
              <p>A loop runs the same code many times, so you don’t have to write it again and again.</p>
              <p>
                <strong>for loop:</strong> when you know how many times to repeat.
              </p>
              <Code file="script.js">{`for (let i = 0; i < 5; i++) {
  console.log(i);   // prints 0, 1, 2, 3, 4
}
// let i = 0  → start at 0
// i < 5      → keep going while i is less than 5
// i++        → increase i by 1 each time`}</Code>
              <p>
                <strong>while loop:</strong> when you don’t know how many times, but want to repeat until a condition
                becomes false.
              </p>
              <Code file="script.js">{`let lives = 3;
while (lives > 0) {
  console.log("Lives left: " + lives);
  lives--;
}`}</Code>
              <p>
                <strong>do...while loop:</strong> runs the code at least once, then checks the condition.
              </p>
              <Code file="script.js">{`let n = 0;
do {
  console.log(n);
  n++;
} while (n < 3);`}</Code>
            </Step>

            <Step muted={at < 3} n={11} title="change the page with javascript" color={RED} emoji="🪄">
              <p>
                This is where it gets fun. <Inline>document</Inline> means your whole web page, and{" "}
                <Inline>getElementById()</Inline> finds the one element with that id. Then <Inline>.innerHTML</Inline>{" "}
                changes what’s inside it:
              </p>
              <Code file="index.html">{`<p id="message">Original</p>`}</Code>
              <Code file="script.js">{`document.getElementById("message").innerHTML = "Changed!";`}</Code>
              <p>
                This changes the text from “Original” to “Changed!”. You can change CSS too, with{" "}
                <Inline>.style</Inline>:
              </p>
              <Code file="script.js">{`const title = document.getElementById("message");
title.style.color = "red";
title.style.backgroundColor = "yellow";
title.style.fontSize = "40px";`}</Code>
              <Tip>
                In JavaScript, CSS names with a dash become one word with a capital letter:{" "}
                <Inline>background-color</Inline> becomes <Inline>backgroundColor</Inline>.
              </Tip>
            </Step>

            <Step muted={at < 3} n={12} title="react to button clicks" color={RED} emoji="🖱️">
              <p>
                Use <Inline>onclick</Inline> to run a function when a button is clicked:
              </p>
              <Code file="index.html">{`<button onclick="sayHi()">Click me</button>
<p id="greeting"></p>`}</Code>
              <Code file="script.js">{`function sayHi() {
  document.getElementById("greeting").innerHTML = "Hi there!";
}`}</Code>
              <p>
                Or use an <strong>event listener</strong>, which listens for user actions from your JavaScript file
                instead:
              </p>
              <Code file="index.html">{`<button id="colorBtn">Change color</button>`}</Code>
              <Code file="script.js">{`const button = document.getElementById("colorBtn");

button.addEventListener("click", function () {
  document.body.style.backgroundColor = "lightyellow";
});`}</Code>
              <p>
                Why use <Inline>addEventListener()</Inline>?
              </p>
              <ul className="list-disc space-y-1 pl-6">
                <li>It keeps your JavaScript separate from your HTML.</li>
                <li>You can attach more than one listener to the same element.</li>
                <li>It’s more flexible and modern.</li>
              </ul>
            </Step>

            <Step muted={at < 3} n={13} title="more things you can add" color={RED} emoji="⏰">
              <p>
                <strong>Alert boxes</strong> for greetings, notifications or confirmations:
              </p>
              <Code file="script.js">{`alert("Welcome to my website!");`}</Code>
              <p>
                <strong>Form validation</strong> to stop empty or wrong answers:
              </p>
              <Code file="index.html">{`<input id="username" placeholder="Your name" />
<button onclick="checkName()">Submit</button>`}</Code>
              <Code file="script.js">{`function checkName() {
  const name = document.getElementById("username").value;
  if (name === "") {
    alert("Please type your name!");
  } else {
    alert("Thanks, " + name + "!");
  }
}`}</Code>
              <p>
                <strong>Timers</strong> to do something later, or again and again:
              </p>
              <Code file="script.js">{`setTimeout(function () {
  console.log("This runs once, after 2 seconds");
}, 2000);

setInterval(function () {
  console.log("This runs every second");
}, 1000);`}</Code>
              <Tip>Times are in milliseconds: 1000 means 1 second.</Tip>
            </Step>

            {at === 3 && <ProgressBookmark at={at} />}

            {/* ── Deployment ── */}
            <Stage when={whenLabel(4, at)} done={at >= 4} title="put it online" emoji="🚀" />

            <Step muted={at < 4} n={14} title="push your code to github" color={TEAL} emoji="📤">
              <ol className="list-decimal space-y-1 pl-6">
                <li>
                  Go to <Inline>github.com/new</Inline>, give your repository a name (for example{" "}
                  <Inline>my-website</Inline>), make it <strong>Public</strong>, and click{" "}
                  <strong>Create repository</strong>. Leave “Add a README” unticked, so the repository starts empty.
                </li>
                <li>
                  In VS Code, open your website folder and a terminal (<strong>Terminal → New Terminal</strong>).
                </li>
                <li>
                  Run these one by one. Replace <Inline>USERNAME</Inline> and <Inline>REPO-NAME</Inline> with yours:
                </li>
              </ol>
              <Code file="terminal">{`git init
git add .
git commit -m "My first website"
git branch -M main
git remote add origin https://github.com/USERNAME/REPO-NAME.git
git push -u origin main`}</Code>
              <ul className="list-disc space-y-1 pl-6">
                <li>
                  <Inline>git add .</Inline> picks up all your files.
                </li>
                <li>
                  <Inline>git commit</Inline> saves a snapshot with a message.
                </li>
                <li>
                  <Inline>git push</Inline> uploads it to GitHub. The first time, it may ask you to sign in.
                </li>
              </ul>
            </Step>

            <Step muted={at < 4} n={15} title="turn on github pages" color={TEAL} emoji="🌍">
              <ol className="list-decimal space-y-1 pl-6">
                <li>
                  On your repository page, open <strong>Settings → Pages</strong>.
                </li>
                <li>
                  Under <strong>Source</strong>, choose <strong>Deploy from a branch</strong>.
                </li>
                <li>
                  Pick the <Inline>main</Inline> branch and the <Inline>/ (root)</Inline> folder, then click{" "}
                  <strong>Save</strong>.
                </li>
                <li>
                  Wait about 2 minutes. Your site is live at <Inline>USERNAME.github.io/REPO-NAME</Inline>.
                </li>
              </ol>
              <p>Changed something? Send the update with three commands, and the live site updates on its own:</p>
              <Code file="terminal">{`git add .
git commit -m "Describe what you changed"
git push`}</Code>
              <Tip>
                Your homepage file must be called <Inline>index.html</Inline> and sit in the main folder, or GitHub
                Pages won’t find it.
              </Tip>
            </Step>

            {at === 4 && <ProgressBookmark at={at} />}

            {/* ── The project ── */}
            <Stage when={whenLabel(5, at)} done={at >= 5} title="your waffles project" emoji="🧇" />

            <Step muted={at < 5} n={16} title="build, ship and submit" color={RED} emoji="🧇">
              <p>
                Time to make your very own project: go beyond HTML and CSS and build something interactive with
                JavaScript. Your website must:
              </p>
              <ul className="space-y-2">
                {WAFFLES_RULES.map((rule) => (
                  <li key={rule} className="flex items-start gap-3">
                    <span className="mt-1.5 size-4 flex-none rounded border-2 border-[#473b47]/40" aria-hidden />
                    <span>{rule}</span>
                  </li>
                ))}
              </ul>
              <p>
                <strong>JavaScript Spread:</strong> each page needs 3 separate JavaScript functions. Each one should:
              </p>
              <ol className="list-decimal space-y-1 pl-6">
                <li>
                  <strong>Interact with the page’s content</strong>, for example change text or an image on click, show
                  or hide a section, or change a style.
                </li>
                <li>
                  <strong>Respond to user input or actions</strong>, for example button clicks (<Inline>onclick</Inline>
                  ), checking form fields (<Inline>onsubmit</Inline>, <Inline>onchange</Inline>), or updating text live
                  from an input box (<Inline>oninput</Inline>).
                </li>
                <li>
                  <strong>Use at least one JavaScript concept</strong>, like event listeners, variables and functions,
                  conditionals, or styling with JavaScript.
                </li>
              </ol>
              <Tip title="before you submit">
                Make sure each function visibly does something on the page, has a clear name (not <Inline>func1</Inline>{" "}
                or <Inline>myCode</Inline>), and is your own code, not copy-pasted. Then make the project open source,
                host it on GitHub Pages and submit it through the Waffles form.
              </Tip>
            </Step>

            {at === 5 && <ProgressBookmark at={at} />}
          </div>
        </div>
      </section>

      {/* Learn more */}
      <section
        data-slide
        className="relative overflow-x-clip border-t-4 border-[#473b47] bg-[#E8F3FF] px-6 py-20 sm:px-12"
      >
        <div className="absolute left-[8%] top-10 max-md:hidden">
          <DraggableSticker src="/stickers/classic/enjoy.png" alt="" width={150} shadow className="-rotate-12" />
        </div>
        <div className="absolute bottom-8 right-[8%] max-md:hidden">
          <DraggableSticker
            src="/stickers/classic/orpheus-skateboarding.png"
            alt=""
            width={120}
            shadow
            className="rotate-6"
          />
        </div>
        <Sparkle className="absolute right-[22%] top-12 size-10 animate-float" />

        <div className="mx-auto max-w-4xl text-center text-[#473b47]">
          <p className="text-6xl" aria-hidden>
            🆘
          </p>
          <h2 className="mt-2 text-5xl font-black sm:text-6xl">stuck? want more?</h2>
          <p className="mx-auto mt-4 max-w-2xl text-xl">
            Totally normal, every coder gets stuck. Ask in our Discord or during the weekly session and someone will
            help you out.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <a
              href={DISCORD_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-block rounded-xl border-4 border-[#473b47] bg-[#5e6fe5] px-8 py-4 text-xl font-bold text-white shadow-[4px_4px_0px_0px_#473b47] transition-all hover:-rotate-1 hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-[2px_2px_0px_0px_#473b47]"
            >
              💬 ask on discord
            </a>
            <Link
              href="/contact"
              className="inline-block rounded-xl border-4 border-[#473b47] bg-white px-8 py-4 text-xl font-bold text-[#473b47] shadow-[4px_4px_0px_0px_#473b47] transition-all hover:rotate-1 hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-[2px_2px_0px_0px_#473b47]"
            >
              get in touch
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t-4 border-[#1F2D3D] bg-white px-6 py-8 text-center sm:px-12">
        <p className="font-medium text-[#1F2D3D]">
          © 2026 Everest Hack Club • made with 🦕 and way too many semicolons •{" "}
          <Link href="/" className="text-[#EC3750] hover:underline">
            Back to Home
          </Link>
        </p>
      </footer>
    </div>
  );
}

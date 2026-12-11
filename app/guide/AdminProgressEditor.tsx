"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { saveClubProgress } from "./actions";
import { STAGES } from "./stages";

type Step = "closed" | "pick" | "confirm1" | "confirm2" | "done";

/**
 * Floating "edit club progress" control on /guide.
 * Only renders for a logged-in organizer whose role is "admin"; the server
 * action checks that again, so hiding the button is not the security.
 */
export default function AdminProgressEditor({
  coveredThrough,
  updatedBy,
  updatedAt,
}: {
  coveredThrough: number;
  updatedBy: string | null;
  updatedAt: string | null;
}) {
  const router = useRouter();
  const [isAdmin, setIsAdmin] = useState(false);
  const [step, setStep] = useState<Step>("closed");
  const [draft, setDraft] = useState(coveredThrough);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  useEffect(() => {
    let cancelled = false;
    fetch("/api/organizer/me", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!cancelled && data?.organizer?.role === "admin") setIsAdmin(true);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  // Esc closes whichever dialog is open
  useEffect(() => {
    if (step === "closed") return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !pending) {
        e.stopPropagation();
        setStep("closed");
      }
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [step, pending]);

  if (!isAdmin) return null;

  const open = () => {
    setDraft(coveredThrough);
    setError(null);
    setStep("pick");
  };

  /** ticking a stage covers everything before it; unticking the last one steps back */
  const toggleStage = (i: number) => setDraft(i === draft ? Math.max(0, i - 1) : i);

  const from = STAGES[coveredThrough];
  const to = STAGES[draft];
  const forward = draft > coveredThrough;

  const save = () => {
    setError(null);
    startTransition(async () => {
      const result = await saveClubProgress(draft);
      if (result.ok) {
        setStep("done");
        router.refresh();
      } else {
        setError(result.error);
      }
    });
  };

  return (
    <>
      <button
        type="button"
        onClick={open}
        className="fixed bottom-5 left-5 z-40 flex items-center gap-2 rounded-full border-4 border-[#473b47] bg-white px-4 py-2 font-black text-[#473b47] shadow-[4px_4px_0px_0px_#473b47] transition-all hover:translate-x-0.5 hover:translate-y-0.5 hover:bg-[#fff8e1] hover:shadow-[2px_2px_0px_0px_#473b47]"
      >
        ✏️ edit club progress
        <span className="rounded-full bg-[#e11d48] px-2 py-0.5 text-[10px] uppercase text-white">admin</span>
      </button>

      {step !== "closed" && (
        <div
          className="fixed inset-0 z-50 grid place-items-center bg-[#1F2D3D]/50 p-4 backdrop-blur-sm"
          onClick={() => !pending && setStep("closed")}
          style={{ animation: "fadeIn .15s ease-out" }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="progress-dialog-title"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-3xl border-4 border-[#473b47] bg-white p-6 text-[#473b47] shadow-[8px_8px_0px_0px_#473b47]"
            style={{ animation: "popIn .2s ease-out" }}
          >
            {step === "pick" && (
              <>
                <p className="text-sm font-black uppercase tracking-widest text-[#e11d48]">admin · club progress</p>
                <h2 id="progress-dialog-title" className="mt-1 text-3xl font-black">
                  where are we now?
                </h2>
                <p className="mt-2 text-[#473b47]/70">
                  Tick everything the club has covered. The “we are here” bookmark moves for everyone.
                </p>
                <ul className="mt-5 space-y-2">
                  {STAGES.map((s, i) => (
                    <li key={s.key}>
                      <label
                        className={`flex cursor-pointer items-center gap-3 rounded-xl border-2 px-3 py-2 font-bold transition ${
                          i <= draft ? "border-[#473b47] bg-[#e9f8f5]" : "border-[#473b47]/20 hover:bg-[#f3faff]"
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={i <= draft}
                          onChange={() => toggleStage(i)}
                          className="size-5 flex-none accent-[#65c3b5]"
                        />
                        <span aria-hidden>{s.icon}</span>
                        <span className="flex-1">{s.label}</span>
                        {i === draft && (
                          <span className="rounded-full bg-[#e11d48] px-2 py-0.5 text-xs text-white">📍 here</span>
                        )}
                      </label>
                    </li>
                  ))}
                </ul>
                {updatedAt && (
                  <p className="mt-4 text-xs text-[#473b47]/60">
                    Last changed {new Date(updatedAt).toLocaleString()}
                    {updatedBy ? ` by ${updatedBy}` : ""}.
                  </p>
                )}
                <div className="mt-6 flex justify-end gap-3">
                  <DialogButton onClick={() => setStep("closed")}>cancel</DialogButton>
                  <DialogButton primary disabled={draft === coveredThrough} onClick={() => setStep("confirm1")}>
                    save…
                  </DialogButton>
                </div>
              </>
            )}

            {step === "confirm1" && (
              <>
                <p className="text-5xl" aria-hidden>
                  🤔
                </p>
                <h2 id="progress-dialog-title" className="mt-2 text-3xl font-black">
                  are you sure?
                </h2>
                <p className="mt-3 text-lg">
                  Move “we are here” from{" "}
                  <strong>
                    {from.icon} {from.label}
                  </strong>{" "}
                  to{" "}
                  <strong>
                    {to.icon} {to.label}
                  </strong>
                  ?
                </p>
                <p className="mt-2 text-[#473b47]/70">
                  {forward
                    ? `This unlocks ${STAGES.slice(coveredThrough + 1, draft + 1)
                        .map((s) => s.label)
                        .join(", ")} on the guide.`
                    : `This locks ${STAGES.slice(draft + 1, coveredThrough + 1)
                        .map((s) => s.label)
                        .join(", ")} again.`}
                </p>
                <div className="mt-6 flex justify-end gap-3">
                  <DialogButton onClick={() => setStep("pick")}>no, go back</DialogButton>
                  <DialogButton primary onClick={() => setStep("confirm2")}>
                    yes
                  </DialogButton>
                </div>
              </>
            )}

            {step === "confirm2" && (
              <>
                <p className="text-5xl" aria-hidden>
                  ⚠️
                </p>
                <h2 id="progress-dialog-title" className="mt-2 text-3xl font-black">
                  really really sure?
                </h2>
                <p className="mt-3 text-lg">
                  This is saved for the <strong>whole club</strong>. Every student who opens the guide will see it
                  straight away.
                </p>
                {error && (
                  <p className="mt-4 rounded-xl border-2 border-[#e11d48] bg-[#fff1f3] p-3 font-bold text-[#e11d48]">
                    {error}
                  </p>
                )}
                <div className="mt-6 flex justify-end gap-3">
                  <DialogButton disabled={pending} onClick={() => setStep("pick")}>
                    wait, no
                  </DialogButton>
                  <DialogButton primary danger disabled={pending} onClick={save}>
                    {pending ? "saving…" : "yes, save it"}
                  </DialogButton>
                </div>
              </>
            )}

            {step === "done" && (
              <div className="text-center">
                <p className="text-6xl" aria-hidden>
                  🎉
                </p>
                <h2 id="progress-dialog-title" className="mt-2 text-3xl font-black">
                  saved!
                </h2>
                <p className="mt-2 text-lg">
                  The club is now at{" "}
                  <strong>
                    {to.icon} {to.label}
                  </strong>
                  .
                </p>
                <div className="mt-6 flex justify-center gap-3">
                  <DialogButton
                    primary
                    onClick={() => {
                      setStep("closed");
                      document.getElementById("progress")?.scrollIntoView({ behavior: "smooth" });
                    }}
                  >
                    show me 📍
                  </DialogButton>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}

function DialogButton({
  children,
  onClick,
  primary = false,
  danger = false,
  disabled = false,
}: {
  children: React.ReactNode;
  onClick: () => void;
  primary?: boolean;
  danger?: boolean;
  disabled?: boolean;
}) {
  const color = danger ? "bg-[#e11d48] text-white" : primary ? "bg-[#5e6fe5] text-white" : "bg-white text-[#473b47]";
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`rounded-xl border-4 border-[#473b47] px-4 py-2 font-black shadow-[3px_3px_0px_0px_#473b47] transition-all hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-[1px_1px_0px_0px_#473b47] disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:translate-x-0 disabled:hover:translate-y-0 ${color}`}
    >
      {children}
    </button>
  );
}

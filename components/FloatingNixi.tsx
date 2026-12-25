"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import Nixi3D, { type NixiActionRequest } from "./Nixi3D";
import { NIXI_DEMO_EVENT, type DemoLang, type NixiDemoEventDetail, pendingDemo } from "@/lib.nixi";

const LANGUAGES: DemoLang[] = ["English", "Hindi", "Hinglish"];
const greetings: Record<DemoLang, { code: string; line: string }> = {
  English: { code: "en-IN", line: "Hi! I’m Nixi, your AI receptionist. Want to see how I answer calls and book appointments?" },
  Hindi: { code: "hi-IN", line: "नमस्ते! मैं निक्सी हूँ, आपकी AI रिसेप्शनिस्ट। देखना चाहेंगे कि मैं कॉल कैसे लेती हूँ और अपॉइंटमेंट कैसे बुक करती हूँ?" },
  Hinglish: { code: "hi-IN", line: "Hi! Main Nixi hoon, aapki AI receptionist. Dekhenge kaise main calls answer karti hoon?" },
};

export default function FloatingNixi() {
  const [open, setOpen] = useState(false);
  const [lang, setLang] = useState<DemoLang>("Hinglish");
  const [talking, setTalking] = useState(false);
  const [action, setAction] = useState<NixiActionRequest>({ name: "hi", id: 0 });
  const triggerRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const wasOpen = useRef(false);
  const g = greetings[lang];

  const stopSpeech = useCallback(() => {
    window.speechSynthesis?.cancel();
    setTalking(false);
  }, []);

  const openPanel = useCallback(() => {
    setOpen(true);
    setAction(a => ({ name: "hi", id: a.id + 1 }));
  }, []);

  const closePanel = useCallback(() => {
    setOpen(false);
    stopSpeech();
  }, [stopSpeech]);

  useEffect(() => {
    if (open) closeRef.current?.focus();
    else if (wasOpen.current) triggerRef.current?.focus();
    wasOpen.current = open;
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closePanel();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, closePanel]);

  useEffect(() => () => {
    window.speechSynthesis?.cancel();
  }, []);

  function speakGreeting() {
    if (!window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(g.line);
    u.lang = g.code;
    u.onstart = () => setTalking(true);
    u.onend = u.onerror = () => setTalking(false);
    window.speechSynthesis.speak(u);
  }

  function chooseLang(next: DemoLang) {
    stopSpeech();
    setLang(next);
    setAction(a => ({ name: "hi", id: a.id + 1 }));
  }

  function startDemo() {
    stopSpeech();
    setOpen(false);
    pendingDemo.lang = lang;
    window.dispatchEvent(new CustomEvent<NixiDemoEventDetail>(NIXI_DEMO_EVENT, { detail: { lang, start: true } }));
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    document.getElementById("demo")?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  }

  return (
    <div
      className="fixed bottom-4 right-4 z-30 sm:bottom-6 sm:right-6"
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
    >
      <div
        ref={triggerRef}
        id="nixi-widget-panel"
        role={open ? undefined : "button"}
        tabIndex={open ? undefined : 0}
        aria-expanded={open}
        aria-controls="nixi-widget-panel"
        aria-label={open ? undefined : "Open Nixi, the NIVARA AI receptionist"}
        onClick={open ? undefined : openPanel}
        onKeyDown={
          open
            ? undefined
            : e => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  openPanel();
                }
              }
        }
        className={
          open
            ? "nixi-pop flex max-h-[min(82svh,36rem)] w-[min(92vw,22rem)] flex-col overflow-hidden rounded-3xl border border-blush bg-cream shadow-2xl"
            : "flex cursor-pointer items-center gap-2 rounded-full border border-blush bg-cream/95 p-1.5 shadow-xl backdrop-blur transition hover:scale-[1.03] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-deep sm:pr-4"
        }
      >
        {open && (
          <header className="flex items-center justify-between bg-blush/70 px-4 py-3">
            <div>
              <p className="text-sm font-extrabold text-deep">Nixi · AI Receptionist</p>
              <p className="text-[11px] font-semibold text-deep/70">Demo preview · not a live call</p>
            </div>
            <button
              ref={closeRef}
              type="button"
              onClick={closePanel}
              aria-label="Close Nixi panel"
              className="grid h-8 w-8 place-items-center rounded-full bg-white/80 text-lg font-bold leading-none text-deep shadow-sm transition hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-deep"
            >
              ×
            </button>
          </header>
        )}

        <div className={open ? "flex min-h-0 flex-1 flex-col" : "flex items-center gap-2"}>
          <div
            className={
              open
                ? "mx-4 mt-3 h-44 shrink-0 overflow-hidden rounded-2xl bg-blush/50"
                : "pointer-events-none relative h-14 w-14 shrink-0 overflow-hidden rounded-full bg-blush sm:h-16 sm:w-16"
            }
          >
            <Nixi3D state="idle" action={action} talking={talking} interactive={open} indicator={open} />
          </div>

          {!open && (
            <span className="hidden text-left leading-tight sm:block">
              <span className="block text-sm font-extrabold text-deep">Ask Nixi</span>
              <span className="block text-[11px] font-semibold text-ink/70">Receptionist help</span>
            </span>
          )}

          {open && (
            <div className="min-h-0 flex-1 overflow-y-auto p-4 pt-3">
              <p className="rounded-2xl bg-white p-3 text-sm font-semibold text-ink shadow-sm" aria-live="polite">
                {g.line}
              </p>

              <fieldset className="mt-3">
                <legend className="mb-1 text-xs font-bold text-deep">Choose a language</legend>
                <div className="flex flex-wrap gap-2">
                  {LANGUAGES.map(l => (
                    <button
                      key={l}
                      type="button"
                      aria-pressed={l === lang}
                      onClick={() => chooseLang(l)}
                      className={`rounded-full px-3 py-1 text-xs font-bold transition-colors ${
                        l === lang ? "bg-deep text-white" : "bg-blush text-deep"
                      }`}
                    >
                      {l}
                    </button>
                  ))}
                </div>
              </fieldset>

              <div className="mt-4 grid gap-2">
                <button type="button" className="btn w-full !py-2.5 text-sm" onClick={startDemo}>
                  Try the receptionist demo
                </button>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={speakGreeting}
                    className="rounded-full bg-blush px-3 py-2 text-xs font-bold text-deep transition hover:bg-dusty/60"
                  >
                    {talking ? "Speaking…" : "🔊 Hear greeting"}
                  </button>
                  <a
                    href="/nixi"
                    className="rounded-full border-2 border-rose px-3 py-2 text-center text-xs font-bold text-deep"
                  >
                    Open Talk page
                  </a>
                </div>
              </div>

              <p className="mt-3 text-[11px] leading-snug text-ink/70">
                This is a simulated demo. It does not make a real phone call or send WhatsApp messages.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

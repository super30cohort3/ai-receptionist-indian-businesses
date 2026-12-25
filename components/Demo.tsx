"use client";
import { useEffect, useState } from "react";
import Nixi3D, { type NixiState } from "./Nixi3D";
import { NIXI_DEMO_EVENT, type DemoLang, type NixiDemoEventDetail, pendingDemo } from "@/lib.nixi";

const script: Record<DemoLang, { code: string; ask: string; want: string; offer: string; done: string }> = {
  English: { code: "en-IN", ask: "Hello, this is Nixi. How can I help you?", want: "I want an appointment tomorrow.", offer: "Sure. Which time suits you?", done: "Your appointment is booked for tomorrow at " },
  Hindi: { code: "hi-IN", ask: "नमस्ते, मैं निक्सी हूँ। मैं आपकी क्या मदद कर सकती हूँ?", want: "मुझे कल का अपॉइंटमेंट चाहिए।", offer: "ज़रूर। आपको कौन सा समय ठीक रहेगा?", done: "आपका अपॉइंटमेंट बुक हो गया है, कल " },
  Hinglish: { code: "hi-IN", ask: "Hello, main Nixi hoon. Aapki kya help kar sakti hoon?", want: "Mujhe kal ka appointment chahiye.", offer: "Sure. Aapko kaunsa time theek rahega?", done: "Aapka appointment book ho gaya hai, kal " },
};

export default function Demo() {
  const [lang, setLang] = useState<DemoLang>("Hinglish");
  const [step, setStep] = useState(0); // 0 idle, 1 ringing, 2 greeting, 3 choose slot, 4 booked
  const [slot, setSlot] = useState("");
  const [talking, setTalking] = useState(false);
  const [run, setRun] = useState(0);
  const s = script[lang];
  function say(line: string) {
    if (!window.speechSynthesis) return;
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(line); u.lang = s.code;
    u.onstart = () => setTalking(true); u.onend = u.onerror = () => setTalking(false);
    speechSynthesis.speak(u);
  }
  useEffect(() => {
    if (step !== 1 && step !== 2) return;
    const t = setTimeout(() => { if (step === 1) say(s.ask); else say(s.offer); setStep(step + 1); }, step === 1 ? 1500 : 4500);
    return () => clearTimeout(t);
  }, [step, run]);
  useEffect(() => () => window.speechSynthesis?.cancel(), []);
  // The floating widget can start this demo with the language chosen there.
  useEffect(() => {
    function start(detail: NixiDemoEventDetail) {
      window.speechSynthesis?.cancel();
      setTalking(false);
      setSlot("");
      setLang(detail.lang);
      setRun(n => n + 1);
      setStep(1);
    }
    function onStart(event: Event) {
      const detail = (event as CustomEvent<NixiDemoEventDetail>).detail;
      if (detail?.start) start(detail);
    }
    window.addEventListener(NIXI_DEMO_EVENT, onStart);
    if (pendingDemo.lang) {
      const lang = pendingDemo.lang;
      pendingDemo.lang = null;
      start({ lang, start: true });
    }
    return () => window.removeEventListener(NIXI_DEMO_EVENT, onStart);
  }, []);
  const nixiState: NixiState = step === 0 ? "idle" : step === 1 ? "incoming" : step === 2 ? "greeting" : step === 3 ? "thinking" : "booked";
  return <div className="card grid gap-4 p-5 md:grid-cols-2">
    <div className="h-80 min-h-0"><Nixi3D state={nixiState} talking={talking} interactive indicator={false} /></div>
    <div className="space-y-3" aria-live="polite">
      <p className="text-xs font-bold text-deep">SIMULATED DEMO: no real call or WhatsApp message is made.</p>
      <label className="block text-sm font-semibold">Language
        <select className="field" value={lang} disabled={step > 0 && step < 4} onChange={e => { setLang(e.target.value as DemoLang); setStep(0); }}>{Object.keys(script).map(l => <option key={l}>{l}</option>)}</select></label>
      {(step === 0 || step === 4) && <button className="btn" onClick={() => setStep(1)}>{step ? "Replay demo" : "Try Nixi Demo"}</button>}
      {step === 1 && <p className="animate-pulse font-bold">📞 Incoming call…</p>}
      {talking && <div aria-hidden className="flex h-8 items-center gap-1">{Array.from({ length: 14 }, (_, i) => <span key={i} className="w-1.5 animate-pulse rounded bg-rose" style={{ height: 8 + (i * 7) % 24, animationDelay: `${i * 80}ms` }} />)}</div>}
      {step >= 2 && <p className="rounded-2xl bg-white p-3">Nixi: {s.ask}</p>}
      {step >= 3 && <><p className="ml-8 rounded-2xl bg-blush p-3">Caller: {s.want}</p><p className="rounded-2xl bg-white p-3">Nixi: {s.offer}</p></>}
      {step === 3 && <div className="flex flex-wrap gap-2">{["11:00 AM", "2:30 PM", "5:00 PM"].map(x => <button key={x} className="btn !px-3" onClick={() => { setSlot(x); setStep(4); say(s.done + x); }}>{x}</button>)}</div>}
      {step === 4 && <div className="rounded-2xl border-2 border-dusty bg-white p-3"><b>WhatsApp preview</b><p>✅ {s.done}{slot}</p></div>}
    </div>
  </div>;
}

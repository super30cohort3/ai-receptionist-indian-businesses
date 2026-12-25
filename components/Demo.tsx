"use client";
import { useEffect, useState } from "react";
import NixiAvatar, { Mood } from "./NixiAvatar";

const script = {
  English: { code: "en-IN", ask: "Hello, this is Nixi. How can I help you?", want: "I want an appointment tomorrow.", offer: "Sure. Which time suits you?", done: "Your appointment is booked for tomorrow at " },
  Hindi: { code: "hi-IN", ask: "नमस्ते, मैं निक्सी हूँ। मैं आपकी क्या मदद कर सकती हूँ?", want: "मुझे कल का अपॉइंटमेंट चाहिए।", offer: "ज़रूर। आपको कौन सा समय ठीक रहेगा?", done: "आपका अपॉइंटमेंट बुक हो गया है, कल " },
  Hinglish: { code: "hi-IN", ask: "Hello, main Nixi hoon. Aapki kya help kar sakti hoon?", want: "Mujhe kal ka appointment chahiye.", offer: "Sure. Aapko kaunsa time theek rahega?", done: "Aapka appointment book ho gaya hai, kal " },
};
type Lang = keyof typeof script;

export default function Demo() {
  const [lang, setLang] = useState<Lang>("Hinglish");
  const [step, setStep] = useState(0); // 0 idle, 1 ringing, 2 greeting, 3 choose slot, 4 booked
  const [slot, setSlot] = useState("");
  const [talking, setTalking] = useState(false);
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
  }, [step]);
  useEffect(() => () => window.speechSynthesis?.cancel(), []);
  const mood: Mood = step === 4 ? "booked" : step === 3 ? "thinking" : "help";
  return <div className="card grid gap-4 p-5 md:grid-cols-2">
    <div className="h-80"><NixiAvatar mood={mood} talking={talking} /></div>
    <div className="space-y-3" aria-live="polite">
      <p className="text-xs font-bold text-deep">SIMULATED DEMO: no real call or WhatsApp message is made.</p>
      <label className="block text-sm font-semibold">Language
        <select className="field" value={lang} disabled={step > 0 && step < 4} onChange={e => { setLang(e.target.value as Lang); setStep(0); }}>{Object.keys(script).map(l => <option key={l}>{l}</option>)}</select></label>
      {(step === 0 || step === 4) && <button className="btn" onClick={() => setStep(1)}>{step ? "Replay demo" : "Try Nixi Demo"}</button>}
      {step === 1 && <p className="animate-pulse font-bold">📞 Incoming call…</p>}
      {talking && <div aria-hidden className="flex h-8 items-center gap-1">{Array.from({ length: 14 }, (_, i) => <span key={i} className="w-1.5 animate-pulse rounded bg-rose" style={{ height: 8 + (i * 7) % 24, animationDelay: `${i * 80}ms` }} />)}</div>}
      {step >= 2 && <p className="rounded-2xl bg-white p-3">Nixi: {s.ask}</p>}
      {step >= 3 && <><p className="ml-8 rounded-2xl bg-blush p-3">Caller: {s.want}</p><p className="rounded-2xl bg-white p-3">Nixi: {s.offer}</p></>}
      {step === 3 && <div className="flex gap-2">{["11:00 AM", "2:30 PM", "5:00 PM"].map(x => <button key={x} className="btn !px-3" onClick={() => { setSlot(x); setStep(4); say(s.done + x); }}>{x}</button>)}</div>}
      {step === 4 && <div className="rounded-2xl border-2 border-dusty bg-white p-3"><b>WhatsApp preview</b><p>✅ {s.done}{slot}</p></div>}
    </div>
  </div>;
}

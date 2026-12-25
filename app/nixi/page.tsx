"use client";
import { Canvas } from "@react-three/fiber";
import { FormEvent, Suspense, useEffect, useState } from "react";
import NixiAvatar from "@/components/NixiAvatar";
import NixiModel, { Emotion, emotions } from "@/components/NixiModel";

const replies: [RegExp, string, Emotion][] = [
  [/hello|hi\b|namaste|नमस्ते/i, "Hey! I'm Nixi, your friendly AI receptionist. How can I help you today?", "happy"],
  [/appointment|book/i, "I can help with appointments. Open the Join page to tell us about your business.", "excited"],
  [/price|cost|kitna/i, "For pricing, please send your details on the Join page.", "caring"],
  [/thank|shukriya|dhanyavad/i, "You're welcome! Take care.", "caring"],
];

export default function Nixi() {
  const [ready, setReady] = useState<boolean | null>(null);
  const [emotion, setEmotion] = useState<Emotion>("happy");
  const [speaking, setSpeaking] = useState(false);
  const [wave, setWave] = useState(0);
  const [text, setText] = useState("Click Nixi, type, or press Talk.");

  useEffect(() => {
    fetch("/nixi.glb", { method: "HEAD" }).then(r => setReady(r.ok), () => setReady(false));
    return () => window.speechSynthesis?.cancel();
  }, []);

  function say(line: string, mood: Emotion) {
    setText(line); setEmotion(mood);
    if (!window.speechSynthesis) return;
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(line);
    u.lang = "en-IN";
    u.onstart = () => setSpeaking(true);
    u.onend = u.onerror = () => setSpeaking(false);
    speechSynthesis.speak(u);
  }
  function answer(q: string) {
    const hit = replies.find(([r]) => r.test(q));
    if (hit) { if (hit[2] === "happy") setWave(w => w + 1); say(hit[1], hit[2]); }
    else say("Sorry, I didn't understand. You can ask about appointments or pricing.", "confused");
  }
  function listen() {
    const w = window as any;
    const Rec = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!Rec) return setText("Voice input isn't supported in this browser. Please type instead.");
    speechSynthesis.cancel(); setSpeaking(false);
    const r = new Rec(); r.lang = "en-IN";
    r.onresult = (e: any) => answer(e.results[0][0].transcript);
    r.onerror = () => { setText("I couldn't hear you. Check microphone permission."); setEmotion("confused"); };
    r.onend = () => setEmotion(m => m === "listening" ? "happy" : m);
    setEmotion("listening"); r.start();
  }
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const q = String(new FormData(e.currentTarget).get("q")).trim();
    if (q) { answer(q); e.currentTarget.reset(); }
  }
  return <main className="mx-auto max-w-3xl px-5 py-6 text-center">
    <a href="/" className="font-bold text-deep">← Back to home</a>
    <h1 className="my-3 text-3xl font-extrabold text-deep">Talk to Nixi</h1>
    <div className="card h-[55svh] overflow-hidden">
      {ready ? <Canvas camera={{ position: [0, 0, 3.2], fov: 35 }}>
        <ambientLight intensity={1.4} /><directionalLight position={[2, 3, 4]} intensity={1.8} />
        <Suspense fallback={null}><NixiModel emotion={emotion} speaking={speaking} wave={wave} onClick={() => answer("hello")} /></Suspense>
      </Canvas> : <NixiAvatar mood={emotion === "thinking" || emotion === "confused" ? "thinking" : emotion === "caring" ? "care" : emotion === "excited" ? "help" : "happy"} talking={speaking} />}
    </div>
    <p role="status" className="my-4 font-semibold">{text}</p>
    <form onSubmit={submit} className="flex gap-2">
      <input name="q" aria-label="Message Nixi" className="field" placeholder="Say hello…" />
      <button className="btn">Send</button><button type="button" className="btn" onClick={listen}>🎙 Talk</button>
    </form>
    <div className="mt-4 flex flex-wrap justify-center gap-2">{(Object.keys(emotions) as Emotion[]).map(m =>
      <button key={m} onClick={() => setEmotion(m)} aria-pressed={m === emotion} className={`rounded-full px-3 py-1 capitalize ${m === emotion ? "bg-deep text-white" : "bg-blush"}`}>{m}</button>)}</div>
  </main>;
}

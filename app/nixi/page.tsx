"use client";
import { FormEvent, useCallback, useEffect, useState } from "react";
import Nixi3D, { type NixiAction, type NixiActionRequest, type NixiState } from "@/components/Nixi3D";

type Emotion = "happy" | "excited" | "curious" | "thinking" | "surprised" | "listening" | "caring" | "confused";
// The GLB has no facial blendshapes, so each mood maps to a body state or an action.
const moods: Record<Emotion, { state: NixiState; action?: NixiAction }> = {
  happy: { state: "idle", action: "hi" },
  excited: { state: "idle", action: "booked" },
  curious: { state: "idle", action: "hi" },
  thinking: { state: "thinking" },
  surprised: { state: "idle", action: "hi" },
  listening: { state: "idle", action: "hi" },
  caring: { state: "idle", action: "care" },
  confused: { state: "thinking" },
};

const replies: [RegExp, string, Emotion][] = [
  [/hello|hi\b|namaste|नमस्ते/i, "Hey! I'm Nixi, your friendly AI receptionist. How can I help you today?", "happy"],
  [/appointment|book/i, "I can help with appointments. Open the Join page to tell us about your business.", "excited"],
  [/price|cost|kitna/i, "For pricing, please send your details on the Join page.", "caring"],
  [/thank|shukriya|dhanyavad/i, "You're welcome! Take care.", "caring"],
];

export default function Nixi() {
  const [emotion, setEmotion] = useState<Emotion>("happy");
  const [speaking, setSpeaking] = useState(false);
  const [text, setText] = useState("Click Nixi, type, or press Talk.");
  const [action, setAction] = useState<NixiActionRequest>({ name: "hi", id: 0 });

  useEffect(() => () => window.speechSynthesis?.cancel(), []);

  const setMood = useCallback((mood: Emotion) => {
    setEmotion(mood);
    const act = moods[mood].action;
    if (act) setAction(a => ({ name: act, id: a.id + 1 }));
  }, []);

  function say(line: string, mood: Emotion) {
    setText(line); setMood(mood);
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
    if (hit) say(hit[1], hit[2]);
    else say("Sorry, I didn't understand. You can ask about appointments or pricing.", "confused");
  }
  function listen() {
    const w = window as any;
    const Rec = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!Rec) return setText("Voice input isn't supported in this browser. Please type instead.");
    speechSynthesis.cancel(); setSpeaking(false);
    const r = new Rec(); r.lang = "en-IN";
    r.onresult = (e: any) => answer(e.results[0][0].transcript);
    r.onerror = () => { setText("I couldn't hear you. Check microphone permission."); setMood("confused"); };
    r.onend = () => setEmotion(m => m === "listening" ? "happy" : m);
    setMood("listening"); r.start();
  }
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const q = String(new FormData(e.currentTarget).get("q")).trim();
    if (q) { answer(q); e.currentTarget.reset(); }
  }
  return <main className="mx-auto max-w-3xl px-5 py-6 text-center">
    <a href="/" className="font-bold text-deep">← Back to home</a>
    <h1 className="my-3 text-3xl font-extrabold text-deep">Talk to Nixi</h1>
    <div className="card h-[55svh] min-h-[320px] overflow-hidden p-2">
      <Nixi3D state={speaking ? "speaking" : moods[emotion].state} action={action} talking={speaking} interactive indicator />
    </div>
    <p role="status" className="my-4 font-semibold">{text}</p>
    <form onSubmit={submit} className="flex gap-2">
      <input name="q" aria-label="Message Nixi" className="field" placeholder="Say hello…" />
      <button className="btn">Send</button><button type="button" className="btn" onClick={listen}>🎙 Talk</button>
    </form>
    <div className="mt-4 flex flex-wrap justify-center gap-2">{(Object.keys(moods) as Emotion[]).map(m =>
      <button key={m} onClick={() => setMood(m)} aria-pressed={m === emotion} className={`rounded-full px-3 py-1 capitalize ${m === emotion ? "bg-deep text-white" : "bg-blush"}`}>{m}</button>)}</div>
  </main>;
}

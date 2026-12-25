"use client";
import { useEffect, useState } from "react";
import Nixi3D, { type NixiAction, type NixiActionRequest } from "./Nixi3D";

const acts: { label: string; text: string; action: NixiAction; hold: number }[] = [
  { label: "Say Hi", text: "Hi! I’m Nixi.", action: "hi", hold: 5200 },
  { label: "Turn Around", text: "Nice to meet you!", action: "turn", hold: 4200 },
  { label: "Booking Done", text: "Your appointment is booked!", action: "booked", hold: 4600 },
  { label: "Take Care", text: "Take care. See you soon.", action: "care", hold: 4600 },
];

export default function HeroNixi() {
  const [i, setI] = useState(0);
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);
  useEffect(() => {
    if (reduced) return;
    const t = setTimeout(() => setI(n => (n + 1) % acts.length), acts[i].hold);
    return () => clearTimeout(t);
  }, [i, reduced]);
  const a = acts[i];
  const action: NixiActionRequest = { name: a.action, id: i };
  return <div className="relative flex h-full w-full flex-col">
    <p aria-live="polite" className="mx-auto rounded-3xl bg-white px-4 py-2 text-sm font-bold text-deep shadow-lg">{a.text}</p>
    <div className="min-h-0 flex-1"><Nixi3D state="idle" action={action} interactive /></div>
    <div className="relative z-10 flex flex-wrap justify-center gap-2" onClick={e => e.stopPropagation()}>{acts.map((x, n) =>
      <button key={x.label} onClick={() => setI(n)} aria-pressed={n === i} className={`rounded-full px-3 py-1 text-xs font-bold transition-colors ${n === i ? "bg-deep text-white" : "bg-blush text-deep"}`}>{x.label}</button>)}</div>
    <div className="mt-1 flex items-center justify-end gap-2 text-[10px]">Created with Tripo Studio<img src="/tripo-qr.png" alt="Tripo QR code" className="h-10 w-10 rounded" /></div>
  </div>;
}

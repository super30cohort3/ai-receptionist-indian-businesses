"use client";
import { useEffect, useState } from "react";
import Spin from "./Spin";

const acts = [
  { label: "Say Hi", text: "Hi! I’m Nixi.", move: "hi", spin: false },
  { label: "Turn Around", text: "Nice to meet you!", move: "", spin: true },
  { label: "Booking Done", text: "Your appointment is booked!", move: "hop", spin: false },
  { label: "Take Care", text: "Take care. See you soon.", move: "bow", spin: false },
];

export default function HeroNixi() {
  const [i, setI] = useState(0);
  useEffect(() => {
    const t = setTimeout(() => setI((i + 1) % acts.length), i === 1 ? 6200 : 4000);
    return () => clearTimeout(t);
  }, [i]);
  const a = acts[i];
  return <div className="relative flex h-full w-full flex-col">
    <p aria-live="polite" className="mx-auto rounded-3xl bg-white px-4 py-2 text-sm font-bold text-deep shadow-lg">{a.text}</p>
    <div className="min-h-0 flex-1"><Spin spin={a.spin} move={a.move} /></div>
    <div className="relative z-10 flex flex-wrap justify-center gap-2" onClick={e => e.stopPropagation()}>{acts.map((x, n) =>
      <button key={x.label} onClick={() => setI(n)} aria-pressed={n === i} className={`rounded-full px-3 py-1 text-xs font-bold ${n === i ? "bg-deep text-white" : "bg-blush text-deep"}`}>{x.label}</button>)}</div>
    <div className="mt-1 flex items-center justify-end gap-2 text-[10px]">Created with Tripo Studio<img src="/tripo-qr.png" alt="Tripo QR code" className="h-10 w-10 rounded" /></div>
  </div>;
}

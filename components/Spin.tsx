"use client";
import { PointerEvent, useEffect, useRef, useState } from "react";
const COUNT = 60;

export default function Spin({ spin = true, move: motion = "" }: { spin?: boolean; move?: string }) {
  const [i, setI] = useState(0);
  const [auto, setAuto] = useState(true);
  useEffect(() => setAuto(true), [spin, motion]);
  const x = useRef<number | null>(null);
  useEffect(() => { for (let n = 0; n < COUNT; n++) new Image().src = `/spin/${n}.webp`; }, []);
  useEffect(() => {
    if (!auto) return;
    if (!spin) { setI(0); return; }
    const t = setInterval(() => setI(n => (n + 1) % COUNT), 100);
    return () => clearInterval(t);
  }, [auto, spin]);
  const turn = (d: number) => setI(n => (n + d + COUNT) % COUNT);
  function move(e: PointerEvent) {
    if (x.current === null) return;
    const d = Math.trunc((e.clientX - x.current) / 6);
    if (d) { turn(d); x.current = e.clientX; }
  }
  return <div tabIndex={0} role="img" aria-label="Nixi, rotating view. Drag or use arrow keys to turn her."
    className="flex h-full w-full cursor-grab select-none justify-center" style={{ touchAction: "pan-y" }}
    onPointerDown={e => { x.current = e.clientX; setAuto(false); e.currentTarget.setPointerCapture(e.pointerId); }}
    onPointerMove={move} onPointerUp={() => (x.current = null)} onPointerCancel={() => (x.current = null)}
    onKeyDown={e => { if (e.key === "ArrowLeft" || e.key === "ArrowRight") { setAuto(false); turn(e.key === "ArrowLeft" ? -1 : 1); } }}>
    <img src={`/spin/${i}.webp`} alt="" draggable={false} className={`h-full min-h-0 object-contain drop-shadow-xl ${motion}`} />
  </div>;
}

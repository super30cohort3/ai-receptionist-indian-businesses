"use client";
import { useEffect, useRef, useState } from "react";

const chapters = ["Wink","Smile","Happy","Thinking","Here to Help","Appointment Booked","Take Care"];
const LENGTH = 3; // seconds per chapter; change if your video differs

export default function VideoDemo() {
  const v = useRef<HTMLVideoElement>(null);
  const [ready, setReady] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(true);
  const [current, setCurrent] = useState(0);
  useEffect(() => { fetch("/nixi-demo.mp4", { method: "HEAD" }).then(r => setReady(r.ok), () => {}); }, []);
  const go = (t: number) => { if (v.current) { v.current.currentTime = t; v.current.play(); } };
  const ctl = "rounded-full bg-blush px-4 py-2 font-bold text-deep disabled:opacity-50";

  return <div className="card p-4">
    <div className="grid aspect-video place-items-center overflow-hidden rounded-3xl bg-blush shadow-xl">
      {ready ? <video ref={v} src="/nixi-demo.mp4" playsInline muted={muted} preload="metadata" className="h-full w-full object-contain"
          onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)}
          onTimeUpdate={e => setCurrent(Math.min(6, Math.floor(e.currentTarget.currentTime / LENGTH)))} />
        : <p className="p-6 text-center font-bold text-deep">Nixi’s video is coming soon.</p>}
    </div>
    <div className="my-3 flex justify-center gap-2">
      <button className={ctl} disabled={!ready} onClick={() => v.current?.paused ? v.current.play() : v.current?.pause()}>{playing ? "Pause" : "Play"}</button>
      <button className={ctl} disabled={!ready} onClick={() => go(0)}>Replay</button>
      <button className={ctl} disabled={!ready} onClick={() => setMuted(!muted)}>{muted ? "Sound on" : "Sound off"}</button>
    </div>
    <div className="flex flex-wrap justify-center gap-2">{chapters.map((c, i) =>
      <button key={c} disabled={!ready} onClick={() => go(i * LENGTH)} aria-current={ready && i === current}
        className={`rounded-full px-3 py-1 text-sm transition ${ready && i === current ? "bg-deep text-white" : "bg-white"}`}>{c}</button>)}</div>
  </div>;
}

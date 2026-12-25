"use client";
export type Mood = "full"|"wink"|"happy"|"thinking"|"help"|"booked"|"care";
const src: Record<Mood, string> = { full: "/nixi.jpg", wink: "/e0.jpg", happy: "/e1.jpg", thinking: "/e2.jpg", help: "/e3.jpg", booked: "/e4.jpg", care: "/e5.jpg" };

// Original artwork, stacked so expressions cross-fade
export default function NixiAvatar({ mood, talking }: { mood: Mood; talking?: boolean }) {
  return <div className={`relative h-full w-full ${talking ? "animate-pulse" : "sway"}`}>
    {(Object.keys(src) as Mood[]).map(m =>
      <img key={m} src={src[m]} alt={m === mood ? `Nixi: ${m}` : ""} aria-hidden={m !== mood}
        className={`absolute inset-0 h-full w-full rounded-3xl object-contain transition-all duration-700 ${m === mood ? "scale-100 opacity-100" : "scale-95 opacity-0"}`} />)}
  </div>;
}

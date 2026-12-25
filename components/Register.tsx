"use client";
import { FormEvent, useState } from "react";
import NixiAvatar from "./NixiAvatar";
import { sections, services } from "@/lib.fields";

export default function Register() {
  const [state, set] = useState<"idle"|"busy"|"done">("idle");
  const [error, setError] = useState("");
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault(); setError("");
    const data = new FormData(e.currentTarget);
    const chosen = data.getAll("services");
    if (!chosen.length) return setError("Please choose at least one service.");
    set("busy");
    try {
      const r = await fetch("/api/register", { method: "POST", body: JSON.stringify({ ...Object.fromEntries(data), services: chosen.join(", ") }) });
      if (!r.ok) throw new Error((await r.json()).error);
      set("done"); window.scrollTo(0, 0);
    } catch (x) { setError((x as Error).message || "Something went wrong."); set("idle"); }
  }
  if (state === "done") return <div role="status" className="card p-8 text-center">
    <div className="mx-auto h-52 w-52"><NixiAvatar mood="happy" /></div>
    <p className="mt-4 text-xl font-bold text-deep">Welcome to NIVARA! Nixi is excited to help your business grow.</p></div>;
  return <form onSubmit={submit} className="grid gap-6">
    {sections.map(([title, fields]) => <fieldset key={title} className="card p-6">
      <h2 className="mb-4 text-xl font-bold text-deep">{title}</h2>
      <div className="grid gap-4 md:grid-cols-2">{fields.map(x => <label key={x.name} className="text-sm font-semibold">{x.label}{!x.optional && " *"}
        {x.options
          ? <select className="field" name={x.name} required defaultValue=""><option value="" disabled>Select</option>{x.options.map(o => <option key={o}>{o}</option>)}</select>
          : <input className="field" name={x.name} type={x.type ?? "text"} required={!x.optional} maxLength={200} min={x.type === "number" ? 1 : undefined}
              pattern={x.name === "mobile" ? "[6-9][0-9]{9}" : x.name === "pin" ? "[1-9][0-9]{5}" : undefined}
              title={x.name === "mobile" ? "10-digit Indian mobile number" : x.name === "pin" ? "6-digit PIN code" : undefined} />}
      </label>)}</div>
    </fieldset>)}
    <fieldset className="card p-6"><h2 className="mb-4 text-xl font-bold text-deep">Services needed *</h2>
      <div className="grid gap-2 md:grid-cols-2">{services.map(s => <label key={s} className="flex gap-2"><input type="checkbox" name="services" value={s} className="accent-deep" />{s}</label>)}</div>
      <label className="mt-4 block text-sm font-semibold">Anything else we should know?<textarea className="field" name="notes" rows={4} maxLength={1000} /></label>
    </fieldset>
    <label className="flex gap-2 text-sm"><input type="checkbox" required className="accent-deep" />I agree that NIVARA may store these details and contact me about this request.</label>
    {error && <p role="alert" className="font-bold text-deep">{error}</p>}
    <button className="btn" disabled={state === "busy"}>{state === "busy" ? "Joining…" : "Join NIVARA ♥"}</button>
  </form>;
}

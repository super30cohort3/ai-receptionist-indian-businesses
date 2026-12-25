import { createClient } from "@supabase/supabase-js";
import { sections } from "@/lib.fields";

const main = ["full_name","business_name","mobile","email","category","city","language"];
export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const get = (k: string) => String(body?.[k] ?? "").trim().slice(0, k === "notes" ? 1000 : 200);
  const fields = sections.flatMap(([, f]) => f);
  if (fields.some(f => !f.optional && !get(f.name)) || !get("services") || !/^[6-9]\d{9}$/.test(get("mobile"))
      || !/^\S+@\S+\.\S+$/.test(get("email")) || !/^[1-9]\d{5}$/.test(get("pin")))
    return Response.json({ error: "Please check your details." }, { status: 400 });
  const row = Object.fromEntries(main.map(k => [k, get(k)]));
  const details = Object.fromEntries([...fields.map(f => f.name), "services", "notes"].filter(k => !main.includes(k)).map(k => [k, get(k)]));
  const { SUPABASE_URL: url, SUPABASE_SERVICE_ROLE_KEY: key } = process.env;
  if (!url || !key) return Response.json({ error: "Registration is not set up yet." }, { status: 503 });
  const { error } = await createClient(url, key).from("registrations").insert({ ...row, details });
  if (error) return Response.json({ error: "Could not save. Please try again." }, { status: 500 });
  return Response.json({ ok: true });
}

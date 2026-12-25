import Register from "@/components/Register";
export const metadata = { title: "Join NIVARA" };
export default function Join() {
  return <main className="mx-auto max-w-3xl px-5 py-8">
    <a href="/" className="font-bold text-deep">← Back to home</a>
    <h1 className="mt-6 text-4xl font-extrabold text-deep">Join NIVARA ♥</h1>
    <p className="mb-8 mt-2">Tell us about your organisation and what you need Nixi to do. Fields marked * are required.</p>
    <Register />
  </main>;
}

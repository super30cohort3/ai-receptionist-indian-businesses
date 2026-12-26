"use client";
import { useState } from "react";

const sampleRequests = [
  { id: 1, patient: "Priya Sharma", phone: "90000 00001", service: "Dental check-up", time: "28 Dec, 5:00 PM", type: "new", status: "pending" },
  { id: 2, patient: "Arjun Mehta", phone: "90000 00002", service: "Skin consultation", time: "29 Dec, 11:30 AM", type: "reschedule", status: "pending" },
  { id: 3, patient: "Sara Khan", phone: "90000 00003", service: "Eye test", time: "30 Dec, 4:00 PM", type: "cancel", status: "pending" },
];

export default function VirtualPage() {
  const [requests, setRequests] = useState(sampleRequests);

  function review(id: number, status: string) {
    setRequests(requests.map((r) => (r.id === id ? { ...r, status } : r)));
  }

  const pending = requests.filter((r) => r.status === "pending");
  const reviewed = requests.filter((r) => r.status !== "pending");

  return (
    <main className="mx-auto max-w-3xl p-8">
      <h1 className="text-3xl font-bold text-deep">Pending requests ({pending.length})</h1>
      <p className="mt-2">Requests from Nixi, waiting for approval.</p>

      {pending.map((r) => (
        <div key={r.id} className="card mt-6 p-6">
          <p className="text-xl font-bold">{r.patient}</p>
          <p>{r.phone}</p>
          <p>{r.service}, {r.time}</p>
          <p className="mt-2 font-bold text-deep">Type: {r.type}</p>
          <div className="mt-4 flex gap-3">
            <button className="btn" onClick={() => review(r.id, "accepted")}>Accept</button>
            <button className="rounded-full border border-deep px-6 font-bold text-deep" onClick={() => review(r.id, "rejected")}>Reject</button>
          </div>
        </div>
      ))}

      <h2 className="mt-10 text-2xl font-bold text-deep">Reviewed ({reviewed.length})</h2>
      {reviewed.map((r) => (
        <p key={r.id} className="mt-3">{r.patient}, {r.type}: <b>{r.status}</b></p>
      ))}
    </main>
  );
}
const requests = [
  { id: 1, patient: "Priya Sharma", phone: "90000 00001", service: "Dental check-up", time: "28 Dec, 5:00 PM", type: "new" },
  { id: 2, patient: "Arjun Mehta", phone: "90000 00002", service: "Skin consultation", time: "29 Dec, 11:30 AM", type: "reschedule" },
  { id: 3, patient: "Sara Khan", phone: "90000 00003", service: "Eye test", time: "30 Dec, 4:00 PM", type: "cancel" },
];

export default function VirtualPage() {
  return (
    <main className="mx-auto max-w-3xl p-8">
      <h1 className="text-3xl font-bold text-deep">Pending requests</h1>
      <p className="mt-2">Requests from Nixi, waiting for approval.</p>

      {requests.map((r) => (
        <div key={r.id} className="card mt-6 p-6">
          <p className="text-xl font-bold">{r.patient}</p>
          <p>{r.phone}</p>
          <p>{r.service}, {r.time}</p>
          <p className="mt-2 font-bold text-deep">Type: {r.type}</p>
        </div>
      ))}
    </main>
  );
}
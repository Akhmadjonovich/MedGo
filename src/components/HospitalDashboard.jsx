import { useEffect, useState } from "react";
import { db, ref, push, onValue } from "../../firebase";

export default function DoctorDashboard() {
  const [patientId, setPatientId] = useState("");
  const [history, setHistory] = useState([]);
  const [note, setNote] = useState("");

  useEffect(() => {
    if (!patientId) return;
    const histRef = ref(db, `patients/${patientId}/history`);
    return onValue(histRef, snap => {
      const val = snap.val() || {};
      setHistory(Object.keys(val).map(k => ({ id: k, ...val[k] })));
    });
  }, [patientId]);

  const addHistory = async () => {
    if (!note || !patientId) return alert("Note va bemor ID kerak");
    await push(ref(db, `patients/${patientId}/history`), { note, date: new Date().toISOString() });
    setNote("");
  };

  return (
    <div className="p-4">
      <h2 className="text-2xl mb-4">Doctor Dashboard</h2>

      <input type="text" placeholder="Bemor ID" value={patientId} onChange={e => setPatientId(e.target.value)} className="border p-2 rounded mb-3" />

      <div className="mb-3">
        <textarea value={note} onChange={e => setNote(e.target.value)} placeholder="Yangi kasallik tarixi yozuvi" className="w-full border p-2 rounded"></textarea>
        <button onClick={addHistory} className="mt-2 px-4 py-2 bg-green-600 text-white rounded">Qo‘shish</button>
      </div>

      <h3 className="font-medium mb-2">Kasallik tarixi</h3>
      <ul className="space-y-2">
        {history.map(h => (
          <li key={h.id} className="p-2 border rounded bg-gray-50">{h.date}: {h.note}</li>
        ))}
      </ul>
    </div>
  );
}

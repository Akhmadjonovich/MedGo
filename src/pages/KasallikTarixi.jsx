import { useEffect, useState } from "react";
import { db, ref, onValue } from "../../firebase";

export default function KasallikTarixi({ patientId }) {
  const [history, setHistory] = useState([]);

  useEffect(() => {
    if (!patientId) return;
    const hRef = ref(db, `medicalHistories/${patientId}`);
    return onValue(hRef, snap => {
      const val = snap.val() || {};
      setHistory(Object.keys(val).map(k => ({ id: k, ...val[k] })));
    });
  }, [patientId]);

  return (
    <div className="p-4">
      <h1 className="text-xl font-semibold mb-4">Kasallik Tarixi</h1>
      {history.length === 0 ? (
        <div>Tarix mavjud emas</div>
      ) : (
        <ul className="space-y-2">
          {history.map(item => (
            <li key={item.id} className="p-2 border rounded">
              <div><strong>Sana:</strong> {new Date(item.date).toLocaleString()}</div>
              <div><strong>Tashxis:</strong> {item.diagnosis}</div>
              <div><strong>Shifoxona:</strong> {item.byHospitalId}</div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

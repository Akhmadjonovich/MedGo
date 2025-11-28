import { useEffect, useState } from "react";
import { db, ref, onValue } from "../../firebase";

export default function Profile({ patientId }) {
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    if (!patientId) return;
    const oRef = ref(db, "ambulanceOrders");
    return onValue(oRef, snap => {
      const val = snap.val() || {};
      const arr = Object.values(val).filter(o => String(o.patientId) === String(patientId));
      setOrders(arr.sort((a,b) => b.time - a.time));
    });
  }, [patientId]);

  return (
    <div className="p-4">
      <h1 className="text-xl font-semibold mb-4">Profil</h1>
      {orders.length === 0 ? (
        <div>Tez yordam chaqiruvlari mavjud emas</div>
      ) : (
        <ul className="space-y-2">
          {orders.map((o, i) => (
            <li key={i} className="p-2 border rounded">
              <div><strong>Sana:</strong> {new Date(o.time).toLocaleString()}</div>
              <div><strong>Manzil:</strong> {o.location.lat}, {o.location.lng}</div>
              <div><strong>Status:</strong> {o.status}</div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

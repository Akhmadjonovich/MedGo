import { useEffect, useState } from "react";
import { db, ref, onValue } from "../../firebase";
import { useUser } from "../contexts/UserContext";

export default function Profile({ patientId }) {
  const { user } = useUser(); // Login da saqlangan user
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    if (!patientId) return;
    const oRef = ref(db, "ambulanceOrders");
    return onValue(oRef, (snap) => {
      const val = snap.val() || {};
      const arr = Object.values(val).filter(
        (o) => String(o.patientId) === String(patientId)
      );
      setOrders(arr.sort((a, b) => b.time - a.time));
    });
  }, [patientId]);

  return (
    <div className="p-4">
      <h1 className="text-xl font-semibold mb-4">Profil</h1>

      {/* 👤 User info */}
      <div className="mb-4 p-3 border rounded bg-gray-50">
        <div><strong>Ism:</strong> {user?.name || "-"}</div>
        <div><strong>Telefon:</strong> {user?.phone || "-"}</div>
        <div><strong>ID:</strong> {user?.id || "-"}</div>
        <div><strong>Roli:</strong> {user?.role || "-"}</div>
      </div>

      {/* 📝 Buyurtmalar */}
      {orders.length === 0 ? (
        <div>Tez yordam chaqiruvlari mavjud emas</div>
      ) : (
        <ul className="space-y-2">
          {orders.map((o, i) => (
            <li key={i} className="p-2 border rounded">
              <div><strong>Sana:</strong> {new Date(o.time).toLocaleString()}</div>
              <div>
                <strong>Manzil:</strong> {o.location.lat}, {o.location.lng}
              </div>
              <div><strong>Status:</strong> {o.status}</div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

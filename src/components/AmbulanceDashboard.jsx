// src/components/AmbulanceDashboard.jsx
import { useEffect, useState } from "react";
import { db, ref, onValue, set } from "../../firebase";
import MapView from "./MapView";

export default function AmbulanceDashboard() {
  const [orders, setOrders] = useState([]);
  const [ambulances, setAmbulances] = useState([
    { id: "amb-1", name: "Ambulance 1", location: { lat: 41.30, lng: 69.24 } },
    { id: "amb-2", name: "Ambulance 2", location: { lat: 41.31, lng: 69.25 } },
    { id: "amb-3", name: "Ambulance 3", location: { lat: 41.29, lng: 69.23 } },
  ]);

  const [activeOrder, setActiveOrder] = useState(null); // {order, ambulance, steps}

  // 1️⃣ Buyurtmalarni realtime kuzatish
  useEffect(() => {
    const oRef = ref(db, "ambulanceOrders");
    return onValue(oRef, (snap) => {
      const val = snap.val() || {};
      const arr = Object.keys(val)
        .map((k) => ({ id: k, ...val[k] }))
        .sort((a, b) => b.time - a.time);
      setOrders(arr);
    });
  }, []);

  // 2️⃣ Ambulance holatini yangilash va marshrut signal
  const assignAmbulance = async (order, ambulance) => {
    alert(`${ambulance.name} ${order.patientName} ga yo'nalmoqda!`);
    // Google Maps Directions API orqali marshrut olish
    const origin = `${ambulance.location.lat},${ambulance.location.lng}`;
    const destination = `${order.location.lat},${order.location.lng}`;
    const steps = await getRouteSteps(origin, destination);
    setActiveOrder({ order, ambulance, steps });
  };

  // Google Maps Directions API orqali marshrut va burilishlarni olish
  const getRouteSteps = (origin, destination) => {
    return new Promise((resolve, reject) => {
      const directionsService = new window.google.maps.DirectionsService();
      directionsService.route(
        {
          origin,
          destination,
          travelMode: window.google.maps.TravelMode.DRIVING,
        },
        (result, status) => {
          if (status === "OK") {
            const steps = result.routes[0].legs[0].steps.map((s) => ({
              start_location: s.start_location.toJSON(),
              end_location: s.end_location.toJSON(),
              distance: s.distance.value,
              maneuver: s.maneuver || "Continue",
              alerted: false,
            }));
            resolve(steps);
          } else {
            reject(status);
          }
        }
      );
    });
  };

  return (
    <div className="p-6">
      <h2 className="text-2xl mb-4">Ambulance Dashboard</h2>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Buyurtmalar */}
        <div className="bg-white p-4 rounded shadow max-h-[500px] overflow-auto">
          <h3 className="font-medium mb-2">Yangi buyurtmalar</h3>
          {orders
            .filter((o) => o.status === "pending")
            .map((o) => (
              <div key={o.id} className="p-2 border rounded mb-2">
                <div className="font-semibold">{o.patientName}</div>
                <div className="text-sm">
                  Manzil: {o.address || `${o.location.lat}, ${o.location.lng}`}
                </div>
                <div className="mt-2">
                  <span className="font-semibold">Assign ambulance:</span>
                  <div className="flex flex-col mt-1">
                    {ambulances.map((a) => (
                      <button
                        key={a.id}
                        className="bg-green-500 text-white px-2 py-1 rounded mb-1"
                        onClick={() => assignAmbulance(o, a)}
                      >
                        {a.name}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            ))}
        </div>

        {/* Xarita */}
        <div className="bg-white p-4 rounded shadow h-[500px]">
          <h3 className="font-medium mb-2">Xarita</h3>
          <MapView
            ambulances={ambulances}
            orders={orders}
            activeOrder={activeOrder}
          />
        </div>
      </div>
    </div>
  );
}

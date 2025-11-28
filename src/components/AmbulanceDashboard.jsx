import { useEffect, useState } from "react";
import { db, ref, onValue, set } from "../../firebase";
import MapView from "./MapView";
import { useUser } from "../contexts/UserContext";

export default function AmbulanceDashboard() {
  const { user } = useUser();
  const ambulanceId = user.id;

  const [orders, setOrders] = useState([]);
  const [ambulanceLoc, setAmbulanceLoc] = useState(null);
  const [activeOrder, setActiveOrder] = useState(null);

  // Ambulance location realtime
  useEffect(() => {
    if (!navigator.geolocation) return;
    const id = navigator.geolocation.watchPosition(
      (pos) => {
        const loc = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        setAmbulanceLoc(loc);
        set(ref(db, `ambulanceLocations/${ambulanceId}`), {
          ...loc,
          updatedAt: Date.now(),
        });

        if (activeOrder?.steps) checkNextTurn(loc, activeOrder.steps);
      },
      (err) => console.error(err),
      { enableHighAccuracy: true, maximumAge: 3000 }
    );
    return () => navigator.geolocation.clearWatch(id);
  }, [ambulanceId, activeOrder]);

  // Orders realtime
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

  // Assign order
  const assignOrder = async (order) => {
    if (!ambulanceLoc) return alert("Location aniqlanmadi!");
    const origin = `${ambulanceLoc.lat},${ambulanceLoc.lng}`;
    const destination = `${order.location.lat},${order.location.lng}`;

    // Google Directions API orqali steps olish
    const steps = await getRouteSteps(origin, destination);

    setActiveOrder({ order, steps, ambulance: ambulanceLoc });
    alert(`${order.patientName} ga yo'nalish boshlandi!`);
  };

  // Google Directions API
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
              start: s.start_location.toJSON(),
              end: s.end_location.toJSON(),
              maneuver: s.maneuver || "continue",
              distance: s.distance.value,
              alerted: false,
            }));
            resolve(steps);
          } else reject(status);
        }
      );
    });
  };

  // Burilish signal
  const getDistance = (lat1, lng1, lat2, lng2) => {
    const R = 6371000;
    const toRad = (x) => (x * Math.PI) / 180;
    const dLat = toRad(lat2 - lat1);
    const dLng = toRad(lng2 - lng1);
    const a =
      Math.sin(dLat / 2) ** 2 +
      Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  };

  const checkNextTurn = (loc, steps) => {
    steps.forEach((s) => {
      if (!s.alerted) {
        const dist = getDistance(loc.lat, loc.lng, s.start.lat, s.start.lng);
        if (dist < 50) {
          alert(`Burilish: ${s.maneuver} (${Math.round(dist)}m qoldi)`);
          s.alerted = true;
        }
      }
    });
  };

  return (
    <div className="p-6">
      <h2 className="text-2xl font-bold mb-4">Ambulance Dashboard</h2>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Buyurtmalar */}
        <div className="bg-white p-4 rounded shadow max-h-[500px] overflow-auto">
          <h3 className="font-semibold mb-2">Yangi buyurtmalar</h3>
          {orders
  .filter((o) => o.status === "pending")
  .map((o) => (
    <div key={o.id} className="p-3 border rounded mb-3 bg-gray-50">
      
      {/* Bemor ismi */}
      <div className="font-semibold text-lg">{o.patientName}</div>
      
      {/* Telefon */}
      <div className="text-sm">
        <strong>Telefon:</strong> {o.phone}
      </div>

      {/* Gender */}
      <div className="text-sm">
        <strong>Jinsi:</strong> {o.gender === "male" ? "Erkak" : "Ayol"}
      </div>

      {/* ID */}
      <div className="text-sm">
        <strong>Bemor ID:</strong> {o.patientId}
      </div>

      {/* Lokatsiya */}
      <div className="text-sm mt-1">
        <strong>Manzil:</strong> {o.location.lat}, {o.location.lng}
      </div>

      <button
        className="mt-2 bg-green-600 text-white px-3 py-1 rounded w-full"
        onClick={() => assignOrder(o)}
      >
        Tanlash & Marshrut
      </button>
    </div>
  ))}

        </div>

        {/* Xarita */}
        <div className="bg-white p-4 rounded shadow h-[500px]">
          <MapView
            ambulance={ambulanceLoc}
            orders={orders}
            activeOrder={activeOrder}
          />
        </div>
      </div>
    </div>
  );
}

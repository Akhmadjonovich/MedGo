// src/components/MapView.jsx
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import { useEffect, useState } from "react";
import L from "leaflet";
import "leaflet-routing-machine";

import patientIconUrl from "/loc.png";
import ambulanceIconUrl from "/car.png";

// Icons
const patientIcon = new L.Icon({
  iconUrl: patientIconUrl,
  iconSize: [35, 35],
  iconAnchor: [17, 35],
});

const ambulanceIcon = new L.Icon({
  iconUrl: ambulanceIconUrl,
  iconSize: [35, 35],
  iconAnchor: [17, 35],
});

// Route drawing component
function RealtimeRouting({ from, to }) {
  const map = useMap();

  useEffect(() => {
    if (!from || !to) return;

    const control = L.Routing.control({
      waypoints: [L.latLng(from.lat, from.lng), L.latLng(to.lat, to.lng)],
      routeWhileDragging: false,
      show: false,
      addWaypoints: false,
      lineOptions: { styles: [{ color: "blue", weight: 5, opacity: 0.7 }] },
      createMarker: (i, wp) => L.marker(wp.latLng),
    }).addTo(map);

    const interval = setInterval(() => {
      control.setWaypoints([L.latLng(from.lat, from.lng), L.latLng(to.lat, to.lng)]);
    }, 2000);

    return () => {
      clearInterval(interval);
      map.removeControl(control);
    };
  }, [from, to, map]);

  return null;
}

export default function MapView({ ambulanceLocation, orders = [], activeOrder }) {
  const center = ambulanceLocation
    ? [ambulanceLocation.lat, ambulanceLocation.lng]
    : [41.2995, 69.2401];

  // 👇 Fake ambulances for demo/testing
  const [fakeAmbulances, setFakeAmbulances] = useState([
    { id: "amb-1", name: "Ambulance 1", location: { lat: center[0] + 0.01, lng: center[1] + 0.01 } },
    { id: "amb-2", name: "Ambulance 2", location: { lat: center[0] - 0.01, lng: center[1] - 0.01 } },
    { id: "amb-3", name: "Ambulance 3", location: { lat: center[0] + 0.015, lng: center[1] - 0.015 } },
  ]);

  // 🔹 Selectable active ambulance for a patient
  const handleAssignAmbulance = (order, ambulance) => {
    alert(`${ambulance.name} ${order.patientName} ga yo'nalmoqda!`);
    // Bu yerda parent componentga signal berib, activeOrder ni update qilish mumkin
  };

  return (
    <MapContainer center={center} zoom={13} style={{ height: "100%", width: "100%" }}>
      <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />

      {/* Ambulances */}
      {fakeAmbulances.map((a) => (
        <Marker key={a.id} position={[a.location.lat, a.location.lng]} icon={ambulanceIcon}>
          <Popup>{a.name}</Popup>
        </Marker>
      ))}

      {/* Orders / Patients */}
      {orders.map((o) => (
        <Marker key={o.id} position={[o.location.lat, o.location.lng]} icon={patientIcon}>
          <Popup>
            {o.patientName} <br />
            Status: {o.status} <br />
            <strong>Assign ambulance:</strong>
            <div className="flex flex-col mt-1">
              {fakeAmbulances.map((a) => (
                <button
                  key={a.id}
                  className="bg-green-500 text-white px-2 py-1 rounded mb-1"
                  onClick={() => handleAssignAmbulance(o, a)}
                >
                  {a.name}
                </button>
              ))}
            </div>
          </Popup>
        </Marker>
      ))}

      {/* Active order route */}
      {activeOrder && activeOrder.ambulanceLocation && (
        <RealtimeRouting from={activeOrder.ambulanceLocation} to={activeOrder.location} />
      )}
    </MapContainer>
  );
}

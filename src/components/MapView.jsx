import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import { useEffect } from "react";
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

export default function MapView({ ambulance, orders = [], activeOrder }) {
  const center = ambulance
    ? [ambulance.lat, ambulance.lng]
    : [41.2995, 69.2401];

  return (
    <MapContainer center={center} zoom={13} style={{ height: "100%", width: "100%" }}>
      <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />

      {/* Ambulance */}
      {ambulance && (
        <Marker position={[ambulance.lat, ambulance.lng]} icon={ambulanceIcon}>
          <Popup>Joriy ambulance</Popup>
        </Marker>
      )}

      {/* Bemorlar */}
      {orders.map((o) => (
        <Marker key={o.id} position={[o.location.lat, o.location.lng]} icon={patientIcon}>
          <Popup>
            {o.patientName} <br />
            Status: {o.status}
          </Popup>
        </Marker>
      ))}

      {/* Tanlangan buyurtma marshruti */}
      {activeOrder && ambulance && activeOrder.order && (
        <RealtimeRouting
          from={ambulance}
          to={activeOrder.order.location}
        />
      )}
    </MapContainer>
  );
}

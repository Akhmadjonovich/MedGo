import { useEffect, useState } from "react";
import { db, ref, onValue, push } from "../../firebase";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import L from "leaflet";

// 🔹 Bemor va ambulans iconlari
import patientIconUrl from "/loc.png";
import ambulanceIconUrl from "/car.png";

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


// Map markazini bemor joyiga o‘zgartirish
function Recenter({ location }) {
  const map = useMap();
  if (location) map.setView([location.lat, location.lng], 15);
  return null;
}

export default function Home({ patientId, patientName, phone }) {
  const [location, setLocation] = useState(null);
  const [selectedLocation, setSelectedLocation] = useState(null);
  const [nameInput, setNameInput] = useState(patientName || "");
  const [phoneInput, setPhoneInput] = useState(phone || "");
  const [gender, setGender] = useState("male");
  const [loading, setLoading] = useState(false);
  const [ambulances, setAmbulances] = useState([]);

  // Browser geolocation
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(pos => {
        const loc = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        setLocation(loc);
        setSelectedLocation(loc);
      });
    }
  }, []);

  // Fake ambulance yoki Firebase’dan olish
  useEffect(() => {
    const ambsRef = ref(db, "ambulanceLocations");
    return onValue(ambsRef, snap => {
      const val = snap.val() || {};
      const arr = Object.keys(val).map(k => ({ id: k, ...val[k] }));
      setAmbulances(arr);
    });
  }, []);

  const callAmbulance = async () => {
    if (!nameInput || !phoneInput || !selectedLocation)
      return alert("Ism, telefon va joylashuv kerak!");
    setLoading(true);
    try {
      await push(ref(db, "ambulanceOrders"), {
        patientId,
        patientName: nameInput,
        phone: phoneInput,
        gender,
        location: selectedLocation,
        status: "pending",
        time: Date.now(),
      });
      alert("Tez yordam chaqirildi!");
    } catch (err) {
      console.error(err);
      alert("Xatolik yuz berdi");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-4">
      <h1 className="text-xl font-semibold mb-4">Salom, {patientName}</h1>

      {/* FORM */}
      <div className="mb-4 space-y-3">
        <input
          type="text"
          placeholder="Ism va Familiya"
          value={nameInput}
          onChange={e => setNameInput(e.target.value)}
          className="w-full border p-2 rounded"
        />
        <input
          type="text"
          placeholder="Telefon raqam"
          value={phoneInput}
          onChange={e => setPhoneInput(e.target.value)}
          className="w-full border p-2 rounded"
        />
        <select
          value={gender}
          onChange={e => setGender(e.target.value)}
          className="w-full border p-2 rounded"
        >
          <option value="male">Erkak</option>
          <option value="female">Ayol</option>
        </select>
        <button
          onClick={callAmbulance}
          className="w-full mt-2 px-4 py-2 bg-blue-600 text-white rounded"
          disabled={loading}
        >
          {loading ? "Yuborilmoqda..." : "Tez yordam chaqirish"}
        </button>
      </div>

      {/* MAP */}
      <div className="bg-white rounded shadow" style={{ height: "50vh" }}>
        {location ? (
          <MapContainer
            center={[location.lat, location.lng]}
            zoom={15}
            style={{ height: "100%", width: "100%" }}
          >
            <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
            <Recenter location={selectedLocation} />

            {/* Bemor marker */}
            <Marker position={[selectedLocation.lat, selectedLocation.lng]} icon={patientIcon}>
              <Popup>{patientName}</Popup>
            </Marker>

            {/* Ambulance markers */}
            {ambulances.map(a => (
              <Marker key={a.id} position={[a.lat, a.lng]} icon={ambulanceIcon}>
                <Popup>Ambulance: {a.id}</Popup>
              </Marker>
            ))}
          </MapContainer>
        ) : (
          <div className="p-4">Joylashuv olinmoqda...</div>
        )}
      </div>
    </div>
  );
}

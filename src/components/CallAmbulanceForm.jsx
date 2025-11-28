import { useState } from "react";
import { db, push, ref, set } from "../../firebase";

export default function CallAmbulanceForm({ patientId, patientName }) {
  const [name, setName] = useState(patientName || "");
  const [surname, setSurname] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async e => {
    e.preventDefault();
    if (!name || !surname || !phone || !address) return alert("Barcha maydonlarni to‘ldiring");
    setLoading(true);

    try {
      // Geocoding: manzil → koordinatalar
      const geoRes = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(address)}`);
      const geoData = await geoRes.json();
      if (!geoData || geoData.length === 0) {
        alert("Manzil topilmadi");
        setLoading(false);
        return;
      }
      const { lat, lon } = geoData[0];

      // Realtime Database ga buyurtma qo‘shish
      await push(ref(db, "ambulanceOrders"), {
        patientId,
        patientName: `${name} ${surname}`,
        phone,
        address,
        location: { lat: parseFloat(lat), lng: parseFloat(lon) },
        status: "pending",
        time: Date.now(),
      });

      setName(patientName || "");
      setSurname("");
      setPhone("");
      setAddress("");
      alert("Tez yordam chaqirildi");
    } catch (err) {
      console.error(err);
      alert("Xatolik yuz berdi");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <input value={name} onChange={e=>setName(e.target.value)} placeholder="Ism" className="w-full border p-2 rounded"/>
      <input value={surname} onChange={e=>setSurname(e.target.value)} placeholder="Familiya" className="w-full border p-2 rounded"/>
      <input value={phone} onChange={e=>setPhone(e.target.value)} placeholder="Telefon" className="w-full border p-2 rounded"/>
      <input value={address} onChange={e=>setAddress(e.target.value)} placeholder="Manzil (masalan: Fargona vil., Rishton t., Jalaye q.)" className="w-full border p-2 rounded"/>
      <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded" disabled={loading}>
        {loading ? "Yuborilmoqda..." : "Tez yordam chaqirish"}
      </button>
    </form>
  );
}

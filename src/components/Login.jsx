import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useUser } from "../contexts/UserContext";

export default function Login() {
  const { setUser } = useUser();
  const navigate = useNavigate();
  const [role, setRole] = useState("patient");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [id, setId] = useState(""); // bemor uchun ID

  const handleLogin = () => {
    if (!name || !phone || (role === "patient" && !id)) {
      return alert("Barcha maydonlarni to‘ldiring");
    }

    const userData = {
      id: role === "patient" ? id : role === "doctor" ? "doctor-demo" : "ambulance-demo",
      name,
      phone,
      role,
    };

    setUser(userData);

    // Roldan kelib chiqib yo‘naltirish
    if (role === "patient") navigate("/");
    else if (role === "doctor") navigate("/doctor");
    else if (role === "ambulance") navigate("/ambulance");
  };

  return (
    <div className="flex flex-col items-center  justify-center h-screen space-y-3 p-4">
      
      <select value={role} onChange={e => setRole(e.target.value)} className="border p-2 rounded w-full max-w-xs">
        <option value="patient">Bemor</option>
        <option value="doctor">Doctor</option>
        <option value="ambulance">Ambulance</option>
      </select>

      <input type="text" placeholder="Ism" value={name} onChange={e => setName(e.target.value)} className="w-full max-w-xs border p-2 rounded" />
      <input type="text" placeholder="Telefon raqam" value={phone} onChange={e => setPhone(e.target.value)} className="w-full max-w-xs border p-2 rounded" />

      {role === "patient" && (
        <input type="text" placeholder="Bemor ID" value={id} onChange={e => setId(e.target.value)} className="w-full max-w-xs border p-2 rounded" />
      )}

      <button onClick={handleLogin} className="px-4 py-2 w-80  bg-blue-600 text-white rounded">
        Kirish
      </button>
    </div>
  );
}

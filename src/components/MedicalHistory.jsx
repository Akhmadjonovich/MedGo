// src/components/MedicalHistory.jsx
import { useEffect, useState } from "react";
import { db, ref, onValue, push, set } from "../../firebase";

export default function MedicalHistory({patientId}){
  const [histories, setHistories] = useState([]);
  const [note, setNote] = useState("");

  useEffect(()=>{
    const histRef = ref(db, `medicalHistories/${patientId}`);
    return onValue(histRef, snap=>{
      const val = snap.val() || {};
      const arr = Object.keys(val).map(k => ({ id: k, ...val[k] })).sort((a,b)=> b.date - a.date);
      setHistories(arr);
    })
  },[patientId]);

  // Bu joy faqat patientga yangi history qo'shmasligi uchun oddiy: shifoxona qo'shadi.
  return (
    <div>
      {histories.length===0 && <p className="text-sm text-gray-500">Tarix yoʻq</p>}
      <ul className="space-y-2">
        {histories.map(h=>(
          <li key={h.id} className="p-2 border rounded">
            <div className="text-sm text-gray-600">{new Date(h.date).toLocaleString()}</div>
            <div className="font-medium">{h.diagnosis}</div>
            <div className="text-sm">{h.note}</div>
            {h.recommendations && <div className="text-sm text-blue-600 mt-1">Tavsiyalar: {h.recommendations}</div>}
          </li>
        ))}
      </ul>
    </div>
  )
}

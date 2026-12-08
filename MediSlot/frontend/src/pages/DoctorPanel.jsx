import React, { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000/api/v1";
const nextStatus = { booked: "checked-in", "checked-in": "in-consultation", "in-consultation": "completed" };

export default function DoctorPanel() {
  const { token } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [message, setMessage] = useState("Doctor status update panel");
  async function updateStatus(id, status) {
    const r = await fetch(`${API}/appointments/${id}/status`, {
      method: "PATCH", headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({ status })
    });
    const d = await r.json();
    if (!r.ok) return setMessage(d.message || "Update failed");
    setAppointments(old => old.map(a => a._id === id ? { ...a, status: d.appointment.status } : a));
    setMessage("Appointment status updated.");
  }
  return <section className="panel"><h1>Doctor Dashboard</h1><p>{message}</p>
    <p>Use the status update API to move appointments through the visit workflow.</p>
    {appointments.map(a => <div key={a._id}>{a.appointmentNo} — {a.status}
      {nextStatus[a.status] && <button onClick={() => updateStatus(a._id, nextStatus[a.status])}>Move to {nextStatus[a.status]}</button>}
    </div>)}
  </section>;
}

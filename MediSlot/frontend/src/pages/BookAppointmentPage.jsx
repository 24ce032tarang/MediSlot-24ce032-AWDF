import React, { useEffect, useMemo, useState } from "react";
import { useAuth } from "../context/AuthContext";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000/api/v1";
const slots = ["09:00", "09:30", "10:00", "10:30", "11:00", "11:30", "12:00", "12:30"];

export default function BookAppointmentPage() {
  const { token, logout } = useAuth();
  const [doctors, setDoctors] = useState([]);
  const [form, setForm] = useState({ doctorId: "", date: "", timeSlot: "09:00", visitType: "in-person" });
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${API}/doctors`).then(r => r.json()).then(d => {
      if (!d.success) throw new Error(d.message);
      setDoctors(d.doctors || []);
    }).catch(e => setMessage(e.message)).finally(() => setLoading(false));
  }, []);

  const selectedDoctor = doctors.find(d => d._id === form.doctorId);
  const fee = useMemo(() => selectedDoctor
    ? Math.round(selectedDoctor.consultationFee * (form.visitType === "video" ? 0.8 : 1)) : 0,
    [selectedDoctor, form.visitType]);

  async function submit(e) {
    e.preventDefault(); setMessage("");
    try {
      const response = await fetch(`${API}/appointments`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(form)
      });
      const data = await response.json();
      if (response.status === 401) { logout(); throw new Error("Session expired. Please log in again."); }
      if (!response.ok) throw new Error(data.message || "Booking failed");
      setMessage(`Appointment booked successfully. Appointment number: ${data.appointment.appointmentNo}`);
    } catch (err) { setMessage(err.message); }
  }

  return <section className="panel">
    <h1>Book an Appointment</h1>
    {loading ? <p>Loading doctors...</p> : <form className="form" onSubmit={submit}>
      <label>Doctor<select required value={form.doctorId} onChange={e => setForm({ ...form, doctorId: e.target.value })}>
        <option value="">Select doctor</option>
        {doctors.filter(d => d.isAvailable).map(d => <option key={d._id} value={d._id}>{d.name} — {d.specialization} (₹{d.consultationFee})</option>)}
      </select></label>
      <label>Date<input type="date" required min={new Date().toISOString().slice(0, 10)} value={form.date} onChange={e => setForm({ ...form, date: e.target.value })} /></label>
      <label>Time slot<select value={form.timeSlot} onChange={e => setForm({ ...form, timeSlot: e.target.value })}>{slots.map(s => <option key={s}>{s}</option>)}</select></label>
      <label>Visit type<select value={form.visitType} onChange={e => setForm({ ...form, visitType: e.target.value })}>
        <option value="in-person">In-person</option><option value="video">Video</option>
      </select></label>
      <h3>Payable fee: ₹{fee}</h3>
      <button disabled={!selectedDoctor}>Book Appointment</button>
    </form>}
    {message && <p className="notice">{message}</p>}
  </section>;
}

import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import AppointmentCard from "../components/AppointmentCard";
import { useAuth } from "../context/AuthContext";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000/api/v1";

export default function MyAppointmentsPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("All");
  const [type, setType] = useState("All");

  async function loadAppointments() {
    setLoading(true); setError("");
    try {
      const r = await fetch(`${API}/appointments/my`, { headers: { Authorization: `Bearer ${token}` } });
      const d = await r.json();
      if (r.status === 401) { logout(); navigate("/"); return; }
      if (!r.ok) throw new Error(d.message);
      setAppointments(d.appointments || []);
    } catch { setError("Unable to load your appointments. Please try again."); }
    finally { setLoading(false); }
  }

  useEffect(() => { loadAppointments(); }, []);

  async function cancelAppointment(appointmentNo) {
    const item = appointments.find(a => a.appointmentNo === appointmentNo);
    if (!item) return;
    try {
      const r = await fetch(`${API}/appointments/${item._id}/cancel`, {
        method: "PATCH", headers: { Authorization: `Bearer ${token}` }
      });
      const d = await r.json();
      if (!r.ok) throw new Error(d.message);
      setAppointments(old => old.map(a => a._id === item._id ? { ...a, status: d.appointment.status } : a));
    } catch (e) { setError(e.message); }
  }

  const filtered = useMemo(() => appointments.filter(a =>
    (status === "All" || a.status === status) &&
    (type === "All" || a.visitType === type)
  ), [appointments, status, type]);

  return <section>
    <h1>My Appointments</h1>
    <div className="filters">
      <label>Status<select value={status} onChange={e => setStatus(e.target.value)}>
        {["All", "booked", "checked-in", "in-consultation", "completed", "cancelled"].map(x => <option key={x}>{x}</option>)}
      </select></label>
      <label>Visit type<select value={type} onChange={e => setType(e.target.value)}>
        {["All", "in-person", "video"].map(x => <option key={x}>{x}</option>)}
      </select></label>
    </div>
    {loading && <p>Loading appointments...</p>}
    {error && <p className="error">{error}</p>}
    {!loading && !error && filtered.length === 0 && <p>No appointments found.</p>}
    <div className="cards">{filtered.map(a => <AppointmentCard key={a._id}
      appointmentNo={a.appointmentNo} doctorName={a.doctorId?.name || "Doctor"}
      date={a.date} timeSlot={a.timeSlot} visitType={a.visitType} status={a.status}
      fee={a.fee} onCancel={cancelAppointment} />)}</div>
  </section>;
}

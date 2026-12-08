import React from "react";

const statusColors = {
  booked: "#2563eb", "checked-in": "#0f766e",
  "in-consultation": "#ea580c", completed: "#15803d", cancelled: "#6b7280"
};

export default function AppointmentCard({
  appointmentNo, doctorName, date, timeSlot, visitType, status, fee, onCancel
}) {
  const formattedDate = date ? new Date(date).toLocaleDateString("en-GB", {
    day: "2-digit", month: "2-digit", year: "numeric", timeZone: "UTC"
  }) : "";
  return <article className="appointment-card">
    <div className="card-heading"><strong>{appointmentNo}</strong>
      <span className="pill" style={{ backgroundColor: statusColors[status] || "#6b7280" }}>{status}</span>
    </div>
    <p><b>Doctor:</b> {doctorName}</p>
    <p><b>Date:</b> {formattedDate}</p>
    <p><b>Time:</b> {timeSlot}</p>
    <p><b>Visit:</b> {visitType} {visitType === "video" && <span className="video-tag">VIDEO</span>}</p>
    <p><b>Fee:</b> ₹{fee}</p>
    {status === "booked" && <button onClick={() => onCancel?.(appointmentNo)}>Cancel</button>}
  </article>;
}

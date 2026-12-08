import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function NavBar() {
  const { token, role, logout } = useAuth();
  const navigate = useNavigate();
  function handleLogout() { logout(); navigate("/"); }
  return <nav className="navbar">
    <Link className="brand" to="/">MediSlot</Link>
    {token && <div className="navlinks">
      <Link to="/book">Book</Link><Link to="/my-appointments">My Appointments</Link>
      {role === "doctor" && <Link to="/doctor">Doctor Panel</Link>}
      <button onClick={handleLogout}>Logout</button>
    </div>}
  </nav>;
}

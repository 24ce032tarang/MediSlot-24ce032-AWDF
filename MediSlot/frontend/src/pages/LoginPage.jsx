import React, { useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000/api/v1";

export default function LoginPage() {
  const { token, login } = useAuth();
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({ name: "", email: "", password: "", phone: "" });
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  if (token) return <Navigate to="/my-appointments" replace />;
  const update = e => setForm({ ...form, [e.target.name]: e.target.value });

  async function submit(e) {
    e.preventDefault(); setMessage(""); setBusy(true);
    try {
      if (mode === "register") {
        const r = await fetch(`${API}/auth/register`, {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify(form)
        });
        const d = await r.json();
        if (!r.ok) throw new Error(d.message || "Registration failed");
        setMessage("Registration successful. Please log in.");
        setMode("login");
      } else {
        await login(form.email, form.password);
      }
    } catch (err) { setMessage(err.message); }
    finally { setBusy(false); }
  }

  return <section className="panel narrow">
    <h1>{mode === "login" ? "Patient Login" : "Patient Registration"}</h1>
    <form onSubmit={submit} className="form">
      {mode === "register" && <>
        <label>Name<input name="name" value={form.name} onChange={update} required /></label>
        <label>Phone<input name="phone" value={form.phone} onChange={update} pattern="[0-9]{10}" required /></label>
      </>}
      <label>Email<input type="email" name="email" value={form.email} onChange={update} required /></label>
      <label>Password<input type="password" name="password" value={form.password} onChange={update} required minLength="6" /></label>
      <button disabled={busy}>{busy ? "Please wait..." : mode === "login" ? "Login" : "Register"}</button>
    </form>
    {message && <p className="notice">{message}</p>}
    <button className="link-button" onClick={() => { setMode(mode === "login" ? "register" : "login"); setMessage(""); }}>
      {mode === "login" ? "Create patient account" : "Already registered? Login"}
    </button>
  </section>;
}

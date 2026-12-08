const express = require("express");
const mongoose = require("mongoose");
const Appointment = require("../models/Appointment");
const Doctor = require("../models/Doctor");
const authGuard = require("../middleware/authGuard");
const authorize = require("../middleware/authorize");
const validateAppointment = require("../middleware/validateAppointment");
const appointmentEvents = require("../events/appointmentEvents");
const router = express.Router();

router.post("/", authGuard, authorize("patient"), validateAppointment, async (req, res, next) => {
  try {
    const { doctorId, date, timeSlot, visitType } = req.body;
    const doctor = await Doctor.findById(doctorId);
    if (!doctor || !doctor.isAvailable) return res.status(400).json({ success: false, message: "Doctor does not exist or is unavailable" });
    const normalizedDate = new Date(`${date}T00:00:00.000Z`);
    const clash = await Appointment.findOne({ doctorId, date: normalizedDate, timeSlot, status: { $ne: "cancelled" } });
    if (clash) return res.status(409).json({ success: false, message: "This slot is already booked" });
    const fee = Math.round(doctor.consultationFee * (visitType === "video" ? 0.8 : 1));
    const appointmentNo = `MS${Date.now()}${Math.floor(100 + Math.random() * 900)}`;
    const appointment = await Appointment.create({
      appointmentNo, patientId: req.user.id, doctorId, date: normalizedDate, timeSlot, visitType, fee
    });
    appointmentEvents.emit("appointment-booked", {
      appointmentNo, doctorName: doctor.name, date: normalizedDate, timeSlot
    });
    res.status(201).json({ success: true, appointment });
  } catch (error) { next(error); }
});

router.get("/my", authGuard, authorize("patient"), async (req, res, next) => {
  try {
    const appointments = await Appointment.find({ patientId: req.user.id })
      .sort({ date: -1 }).populate("doctorId", "name specialization");
    res.json({ success: true, appointments });
  } catch (error) { next(error); }
});

router.patch("/:id/cancel", authGuard, async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ success: false, message: "Invalid appointment ID" });
    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) return res.status(404).json({ success: false, message: "Appointment not found" });
    if (String(appointment.patientId) !== req.user.id) return res.status(403).json({ success: false, message: "You cannot cancel this appointment" });
    if (appointment.status !== "booked") return res.status(400).json({ success: false, message: "Only booked appointments can be cancelled" });
    appointment.status = "cancelled"; await appointment.save();
    res.json({ success: true, appointment });
  } catch (error) { next(error); }
});

router.patch("/:id/status", authGuard, authorize("doctor"), async (req, res, next) => {
  try {
    const order = ["booked", "checked-in", "in-consultation", "completed"];
    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) return res.status(404).json({ success: false, message: "Appointment not found" });
    const current = order.indexOf(appointment.status);
    if (order[current + 1] !== req.body.status) return res.status(400).json({ success: false, message: "Only the next status is allowed" });
    appointment.status = req.body.status; await appointment.save();
    res.json({ success: true, appointment });
  } catch (error) { next(error); }
});

module.exports = router;

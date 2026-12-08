const mongoose = require("mongoose");
const slots = ["09:00", "09:30", "10:00", "10:30", "11:00", "11:30", "12:00", "12:30"];

module.exports = function validateAppointment(req, res, next) {
  const { doctorId, date, timeSlot, visitType } = req.body;
  if (!mongoose.isValidObjectId(doctorId)) return res.status(400).json({ success: false, message: "Invalid doctorId" });
  const parsed = new Date(date);
  if (!date || Number.isNaN(parsed.getTime())) return res.status(400).json({ success: false, message: "Invalid date" });
  const today = new Date(); today.setUTCHours(0, 0, 0, 0);
  const selected = new Date(`${date}T00:00:00.000Z`);
  if (selected < today) return res.status(400).json({ success: false, message: "Date cannot be in the past" });
  if (!slots.includes(timeSlot)) return res.status(400).json({ success: false, message: "Invalid time slot" });
  if (!["in-person", "video"].includes(visitType)) return res.status(400).json({ success: false, message: "Invalid visit type" });
  next();
};

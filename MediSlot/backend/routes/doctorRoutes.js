const express = require("express");
const Doctor = require("../models/Doctor");
const authGuard = require("../middleware/authGuard");
const authorize = require("../middleware/authorize");
const NodeCache = require("node-cache");
const router = express.Router();
const cache = new NodeCache({ stdTTL: 60 });

router.get("/", async (req, res, next) => {
  try {
    const cached = cache.get("doctors:all");
    if (cached) { res.set("X-Cache", "HIT"); return res.json({ success: true, doctors: cached }); }
    const doctors = await Doctor.find().lean();
    cache.set("doctors:all", doctors);
    res.set("X-Cache", "MISS");
    res.json({ success: true, doctors });
  } catch (error) { next(error); }
});

router.patch("/:id", authGuard, authorize("doctor"), async (req, res, next) => {
  try {
    const doctor = await Doctor.findById(req.params.id);
    if (!doctor) return res.status(404).json({ success: false, message: "Doctor not found" });
    doctor.isAvailable = typeof req.body.isAvailable === "boolean" ? req.body.isAvailable : !doctor.isAvailable;
    await doctor.save();
    cache.del("doctors:all");
    res.json({ success: true, doctor });
  } catch (error) { next(error); }
});

module.exports = router;

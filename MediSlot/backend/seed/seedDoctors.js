require("dotenv").config();
const connectDB = require("../config/db");
const Doctor = require("../models/Doctor");

async function seed() {
  try {
    await connectDB();
    await Doctor.deleteMany({});
    await Doctor.insertMany([
      { name: "Dr. Asha Patel", specialization: "Cardiology", consultationFee: 800, isAvailable: true },
      { name: "Dr. Rahul Shah", specialization: "Dermatology", consultationFee: 500, isAvailable: true },
      { name: "Dr. Neha Desai", specialization: "Neurology", consultationFee: 1200, isAvailable: false }
    ]);
    console.log("Three sample doctors inserted");
    process.exit(0);
  } catch (error) { console.error(error); process.exit(1); }
}
seed();

// seeds/adminSeed.js — creates the first superadmin account
// Run once: npm run seed

require("dotenv").config();
const mongoose = require("mongoose");
const User = require("../models/User");

async function seed() {
  await mongoose.connect(process.env.MONGO_URI);
  console.log("Connected to MongoDB");

  const existing = await User.findOne({ role: "superadmin" });
  if (existing) {
    console.log("Superadmin already exists:", existing.email);
    process.exit(0);
  }

  const admin = await User.create({
    name:         "Super Admin",
    email:        "admin@growmorex.in",
    passwordHash: "Admin@1234",    // pre-save hook hashes this
    role:         "superadmin",
    status:       "active",
  });

  console.log("Superadmin created:", admin.email);
  console.log("Password: Admin@1234  — change this after first login");
  process.exit(0);
}

seed().catch((err) => { console.error(err); process.exit(1); });

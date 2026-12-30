// seeds/adminSeed.js — creates the first superadmin account
// Run: npm run seed
// Reads ADMIN_EMAIL / ADMIN_PASSWORD from .env; falls back to defaults.
// Never creates duplicates — checks both email and role.

require("dotenv").config();
const mongoose = require("mongoose");
const User     = require("../models/User");

const EMAIL    = process.env.ADMIN_EMAIL    || "admin@growmorex.in";
const PASSWORD = process.env.ADMIN_PASSWORD || "Admin@1234";
const NAME     = process.env.ADMIN_NAME     || "Super Admin";

async function seed() {
  await mongoose.connect(process.env.MONGO_URI);
  console.log("Connected to MongoDB");

  // Check for existing superadmin with same email
  const byEmail = await User.findOne({ email: EMAIL.toLowerCase() });
  if (byEmail) {
    console.log(`\n✅  Account already exists: ${byEmail.email}  (role: ${byEmail.role})`);
    console.log("    No changes made.\n");
    process.exit(0);
  }

  // Check for any superadmin (different email)
  const existing = await User.findOne({ role: "superadmin" });
  if (existing) {
    console.log(`\n✅  A superadmin already exists: ${existing.email}`);
    console.log("    If you want another one, change ADMIN_EMAIL in .env.\n");
    process.exit(0);
  }

  const admin = await User.create({
    name:         NAME,
    email:        EMAIL.toLowerCase(),
    passwordHash: PASSWORD,  // pre-save hook bcrypt-hashes this
    role:         "superadmin",
    status:       "active",
  });

  console.log(`\n✅  Superadmin created`);
  console.log(`    Email   : ${admin.email}`);
  console.log(`    Password: ${PASSWORD}  ← change after first login\n`);
  process.exit(0);
}

seed().catch((err) => { console.error(err); process.exit(1); });

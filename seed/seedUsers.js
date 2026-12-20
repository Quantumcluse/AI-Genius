import "dotenv/config";
import mongoose from "mongoose";
import connectDB from "../config/db.js";
import User from "../models/User.js";

/**
 * Creates or resets the three demo users. Other users are left alone.
 * The passwords are public, so this must never run against a real database.
 */
const demoUsers = [
  { email: "admin@example.com", password: "Admin-demo-1", role: "Admin" },
  { email: "premium@example.com", password: "Premium-demo-1", role: "Premium_User" },
  { email: "free@example.com", password: "Free-demo-1", role: "Free_User" },
];

try {
  if (process.env.NODE_ENV === "production") {
    throw new Error("demo users have public passwords and cannot be created in production");
  }
  await connectDB(process.env.MONGO_URI);
  await User.deleteMany({ email: { $in: demoUsers.map((user) => user.email) } });
  for (const user of await User.create(demoUsers)) console.log(`${user.email} (${user.role})`);
} catch (error) {
  console.error(`Seeding failed: ${error.message}`);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}

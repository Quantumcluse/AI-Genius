import mongoose from "mongoose";
import dotenv from "dotenv";
import User from "../models/User.js";
import connectDB from "../config/db.js";

dotenv.config();

/**
 * Seed database with test users
 * Run: npm run seed
 */
const seedUsers = async () => {
  try {
    // Connect to database
    await connectDB();

    // Clear existing users
    await User.deleteMany({});
    console.log("✓ Cleared existing users");

    // Create seed users
    const users = await User.create([
      {
        email: "admin@aigenius.com",
        password: "Admin123",
        role: "Admin",
      },
      {
        email: "premium@aigenius.com",
        password: "Premium123",
        role: "Premium_User",
      },
      {
        email: "free@aigenius.com",
        password: "Free123",
        role: "Free_User",
      },
    ]);

    console.log("✓ Users seeded successfully:");
    users.forEach((user) => {
      console.log(`  - ${user.email} (${user.role})`);
    });

    // Disconnect from database
    await mongoose.disconnect();
    console.log("✓ Database disconnected");

    process.exit(0);
  } catch (error) {
    console.error("✗ Error seeding database:", error.message);
    process.exit(1);
  }
};

// Run seed function
seedUsers();

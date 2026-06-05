import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from '../models/User.js';
import connectDB from '../config/db.js';

dotenv.config();

connectDB();

const importData = async () => {
  try {
    // Clear out existing users
    await User.deleteMany();

    const users = [
      {
        email: 'admin@aigenius.com',
        password: 'Admin123',
        role: 'Admin',
      },
      {
        email: 'premium@aigenius.com',
        password: 'Premium123',
        role: 'Premium_User',
      },
      {
        email: 'free@aigenius.com',
        password: 'Free123',
        role: 'Free_User',
      },
    ];

    await User.insertMany(users);

    console.log('Users Data Imported!');
    process.exit();
  } catch (error) {
    console.error(`Error with seeding data: ${error.message}`);
    process.exit(1);
  }
};

if (process.argv[2] === '-d') {
  // destroy data logic if needed
} else {
  importData();
}
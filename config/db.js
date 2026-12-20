import mongoose from "mongoose";

/**
 * Connect to MongoDB.
 * @param {string} uri - Connection string. It may contain a password, so it is never logged.
 */
const connectDB = async (uri) => {
  if (!uri) throw new Error("MONGO_URI must be set");
  const { connection } = await mongoose.connect(uri);
  console.log(`MongoDB connected: ${connection.host}`);
};

export default connectDB;

import "dotenv/config";
import mongoose from "mongoose";
import { createApp } from "./app.js";
import connectDB from "./config/db.js";
import { loadConfig } from "./config/env.js";

try {
  const config = loadConfig();
  await connectDB(config.mongoUri);

  const server = createApp(config).listen(config.port, () => {
    console.log(`AI-Genius API listening on port ${config.port}`);
  });

  const stop = () => server.close(() => mongoose.disconnect());
  process.on("SIGINT", stop);
  process.on("SIGTERM", stop);
} catch (error) {
  console.error(`Could not start: ${error.message}`);
  process.exit(1);
}

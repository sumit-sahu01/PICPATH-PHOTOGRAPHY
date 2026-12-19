import mongoose from "mongoose";
import { app } from "./app.js";
import { connectDatabase } from "./config/database.js";
try {
  await connectDatabase();
  const server = app.listen(process.env.PORT || 5000, "127.0.0.1", () =>
    console.log("API ready"),
  );
  for (const event of ["SIGINT", "SIGTERM"])
    process.once(event, () => server.close(() => mongoose.disconnect()));
} catch {
  console.error("Database connection failed");
  process.exitCode = 1;
}

import mongoose from "mongoose";
import { User } from "../models/index.js";
export async function connectDatabase() {
  await mongoose.connect(process.env.MONGODB_URI, {
    serverSelectionTimeoutMS: 5000,
  });
  await User.init();
}

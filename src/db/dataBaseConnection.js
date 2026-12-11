import mongoose from "mongoose";
import { MONGO_URL } from "../config/config.js";

// CONNECT TO MONGODB DATABASE
const connectDB = async () => {
  return await mongoose.connect(MONGO_URL);
};

export default connectDB;

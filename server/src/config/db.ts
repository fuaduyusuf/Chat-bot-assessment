import mongoose from "mongoose";
import { getErrorMessage } from "../utils/getErrorMessage";
import { logger } from "../utils/logger";

export const connectDB = async (uri: string): Promise<mongoose.Connection> => {
  try {
    const connectionInstance = await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 10000,
    });
    logger.info(`MongoDB connected: ${connectionInstance.connection.host}`);

    mongoose.connection.on("error", (err: Error) => {
      logger.error(`MongoDB runtime connection error: ${err.message}`);
    });
    mongoose.connection.on("disconnected", () => {
      logger.warn("MongoDB disconnected");
    });

    return connectionInstance.connection;
  } catch (error) {
    logger.error(`Initial MongoDB connection error: ${getErrorMessage(error)}`);
    throw error;
  }
};

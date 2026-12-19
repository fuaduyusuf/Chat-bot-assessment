import mongoose from "mongoose";
import type { ChatState } from "../types/chat";
import {
  CHAT_STATES,
  DEVICE_ID_REGEX,
  LIMITS,
  EMAIL_REGEX,
} from "../utils/constants";

// Where one device is in the conversation. One document per device.
export interface SessionData {
  deviceId: string;
  state: ChatState;
  itemId: number | null;
  optionId: number | null;
  email: string | null;
}

const sessionSchema = new mongoose.Schema(
  {
    deviceId: {
      type: String,
      required: [true, "Device id is required"],
      unique: true,
      trim: true,
      match: [DEVICE_ID_REGEX, "Invalid device id"],
    },

    state: {
      type: String,
      enum: {
        values: [...CHAT_STATES],
        message: "Invalid chat state",
      },
      default: "MAIN",
    },

    itemId: {
      type: Number,
      default: null,
    },

    optionId: {
      type: Number,
      default: null,
    },

    email: {
      type: String,
      trim: true,
      lowercase: true,
      maxlength: [254, "Email cannot exceed 254 characters"],
      match: [EMAIL_REGEX, "Please provide a valid email"],
      default: null,
    },
  },
  { timestamps: true },
);

// MongoDB itself deletes sessions that nobody has touched for a long time.
sessionSchema.index(
  { updatedAt: 1 },
  { expireAfterSeconds: LIMITS.SESSION_IDLE_DAYS * 24 * 60 * 60 },
);

const Session = mongoose.model<SessionData>("Session", sessionSchema);

export default Session;

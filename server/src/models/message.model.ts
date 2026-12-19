import mongoose from "mongoose";
import type { Sender } from "../types/chat";
import { DEVICE_ID_REGEX, LIMITS } from "../utils/constants";

// One chat bubble. Stored so a returning device sees its conversation.
export interface MessageData {
  deviceId: string;
  sender: Sender;
  text: string;
  eventKey?: string;
  createdAt: Date;
}

const messageSchema = new mongoose.Schema(
  {
    deviceId: {
      type: String,
      required: [true, "Device id is required"],
      trim: true,
      match: [DEVICE_ID_REGEX, "Invalid device id"],
    },

    sender: {
      type: String,
      enum: {
        values: ["bot", "user"],
        message: "Sender must be either bot or user",
      },
      required: [true, "Message sender is required"],
    },

    text: {
      type: String,
      required: [true, "Message text is required"],
      maxlength: [20000, "Message text is too long"],
    },
    eventKey: {
      type: String,
      trim: true,
    },
  },
  { timestamps: { createdAt: true, updatedAt: false } },
);

// "Give me the latest messages of this device" is the one query we run all the time.
messageSchema.index({ deviceId: 1, _id: -1 });

// Prevent duplicate system events for the same device.
messageSchema.index(
  { deviceId: 1, eventKey: 1 },
  {
    unique: true,
    partialFilterExpression: {
      eventKey: { $type: "string" },
    },
  },
);

// Old messages are deleted by MongoDB itself.
messageSchema.index(
  { createdAt: 1 },
  { expireAfterSeconds: LIMITS.SESSION_IDLE_DAYS * 24 * 60 * 60 },
);

const Message = mongoose.model<MessageData>("Message", messageSchema);
export default Message;

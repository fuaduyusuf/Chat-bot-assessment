import mongoose from "mongoose";
import { DEVICE_ID_REGEX, LIMITS, MAX_QUANTITY } from "../utils/constants";

// One line per item + option per device: ordering the same thing again adds to that line.
export interface CartLineData {
  deviceId: string;
  itemId: number;
  optionId: number;
  name: string;
  optionLabel: string;
  unitPrice: number;
  quantity: number;
}

const cartLineSchema = new mongoose.Schema(
  {
    deviceId: {
      type: String,
      required: [true, "Device id is required"],
      trim: true,
      match: [DEVICE_ID_REGEX, "Invalid device id"],
    },

    itemId: {
      type: Number,
      required: [true, "Cart item id is required"],
    },

    optionId: {
      type: Number,
      required: [true, "Cart option id is required"],
    },

    name: {
      type: String,
      required: [true, "Cart item name is required"],
      trim: true,
    },

    optionLabel: {
      type: String,
      required: [true, "Cart option label is required"],
      trim: true,
    },

    unitPrice: {
      type: Number,
      required: [true, "Unit price is required"],
      min: [0, "Unit price cannot be negative"],
    },

    quantity: {
      type: Number,
      required: [true, "Quantity is required"],
      min: [1, "Quantity must be at least 1"],
      max: [MAX_QUANTITY, `Quantity cannot exceed ${MAX_QUANTITY}`],
    },
  },
  { timestamps: true },
);

// One line per item + option per device: ordering the same thing again adds to that line.
cartLineSchema.index({ deviceId: 1, itemId: 1, optionId: 1 }, { unique: true });

// An abandoned cart disappears by itself.
cartLineSchema.index(
  { updatedAt: 1 },
  { expireAfterSeconds: LIMITS.SESSION_IDLE_DAYS * 24 * 60 * 60 },
);

const CartLine = mongoose.model<CartLineData>("CartLine", cartLineSchema);
export default CartLine;

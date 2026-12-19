import mongoose from "mongoose";
import type { OrderData } from "../types/order";
import {
  DEVICE_ID_REGEX,
  EMAIL_REGEX,
  LIMITS,
  MAX_QUANTITY,
  ORDER_STATUS_VALUES,
} from "../utils/constants";

// A frozen copy of one cart line, taken at checkout.
const orderItemSchema = new mongoose.Schema(
  {
    itemId: {
      type: Number,
      required: [true, "Item id is required"],
    },
    optionId: {
      type: Number,
      required: [true, "Option id is required"],
    },
    name: {
      type: String,
      required: [true, "Item name is required"],
      trim: true,
    },
    optionLabel: {
      type: String,
      required: [true, "Option label is required"],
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
  { _id: false },
);

const orderSchema = new mongoose.Schema(
  {
    deviceId: {
      type: String,
      required: [true, "Device id is required"],
      trim: true,
      match: [DEVICE_ID_REGEX, "Invalid device id"],
    },

    orderNumber: {
      type: String,
      required: [true, "Order number is required"],
      unique: true,
      trim: true,
    },

    items: {
      type: [orderItemSchema],
      validate: {
        validator: (items: unknown[]) =>
          items.length >= 1 && items.length <= LIMITS.MAX_CART_LINES,
        message: `An order needs between 1 and ${LIMITS.MAX_CART_LINES} items`,
      },
    },

    total: {
      type: Number,
      required: [true, "Order total is required"],
      min: [0, "Total cannot be negative"],
      validate: {
        validator: Number.isInteger,
        message: "Total must be a whole number of naira",
      },
    },

    status: {
      type: String,
      enum: {
        values: [...ORDER_STATUS_VALUES],
        message: "Status must be placed, paid, cancelled or expired",
      },
      default: "placed",
    },

    scheduledFor: {
      type: Date,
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

    paymentReferences: {
      type: [String],
      default: [],
    },

    duplicatePaymentReferences: {
      type: [String],
      default: [],
    },

    paidPaymentReference: {
      type: String,
      default: null,
    },

    paidAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true },
);

orderSchema.index({ deviceId: 1, createdAt: -1 }); // a customer's order history
orderSchema.index({ paymentReferences: 1 }); // find an order from a Paystack reference
orderSchema.index({ status: 1, createdAt: 1 }); // sweep unpaid orders that have expired

const Order = mongoose.model<OrderData>("Order", orderSchema);

export default Order;

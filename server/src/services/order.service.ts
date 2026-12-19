import mongoose, { type Types } from "mongoose";
import CartLine from "../models/cartLine.model";
import Order from "../models/order.model";
import type { OrderRecord } from "../types/order";
import { totalOf } from "../utils/cart";
import { LIMITS } from "../utils/constants";
import createError from "../utils/createError";
import { generateOrderNumber } from "../utils/generateIds";
import { getCart } from "./cart.service";

const DUPLICATE_KEY_ERROR = 11000;
const ORDER_NUMBER_ATTEMPTS = 5;

export interface PlacedOrderSummary {
  orderNumber: string;
  items: OrderRecord["items"];
  total: number;
}

const isDuplicateKey = (error: unknown): boolean =>
  (error as { code?: number }).code === DUPLICATE_KEY_ERROR;

// Closes old unpaid orders before returning the customer's latest
export const getLatestUnpaidOrder = async (
  deviceId: string,
): Promise<OrderRecord | null> => {
  await expireStaleOrders(deviceId);

  return Order.findOne({ deviceId, status: "placed" })
    .sort({ createdAt: -1 })
    .lean<OrderRecord>();
};

export const placeOrder = async (
  deviceId: string,
): Promise<PlacedOrderSummary> => {
  // Reuse an existing unpaid order.
  const existingOrder = await getLatestUnpaidOrder(deviceId);

  if (existingOrder) {
    return {
      orderNumber: existingOrder.orderNumber,
      items: existingOrder.items,
      total: existingOrder.total,
    };
  }

  const cart = await getCart(deviceId);
  if (cart.length === 0) {
    throw createError("No order to place", 400);
  }

  // Freeze the current cart and its prices.
  const items = cart.map(
    ({ itemId, optionId, name, optionLabel, unitPrice, quantity }) => ({
      itemId,
      optionId,
      name,
      optionLabel,
      unitPrice,
      quantity,
    }),
  );

  const total = totalOf(items);

  for (let attempt = 1; attempt <= ORDER_NUMBER_ATTEMPTS; attempt += 1) {
    const orderNumber = generateOrderNumber();
    const dbSession = await mongoose.startSession();

    try {
      await dbSession.withTransaction(async () => {
        await Order.create([{ deviceId, orderNumber, items, total }], {
          session: dbSession,
        });

        await CartLine.deleteMany({ deviceId }, { session: dbSession });
      });

      return { orderNumber, items, total };
    } catch (error) {
      if (!isDuplicateKey(error)) {
        throw error;
      }
    } finally {
      await dbSession.endSession();
    }
  }

  throw createError(
    "Could not place the order right now. Please try again.",
    503,
  );
};

// Expires unpaid orders that have exceeded the allowed payment window.
export const expireStaleOrders = async (deviceId: string): Promise<void> => {
  const cutoff = new Date(
    Date.now() - LIMITS.UNPAID_ORDER_EXPIRY_MINUTES * 60 * 1000,
  );

  await Order.updateMany(
    {
      deviceId,
      status: "placed",
      createdAt: { $lt: cutoff },
    },
    {
      $set: { status: "expired" },
    },
  );
};

// Returns a device's order history, newest first. */
export const getOrderHistory = async (
  deviceId: string,
): Promise<OrderRecord[]> => {
  await expireStaleOrders(deviceId);

  return Order.find({ deviceId })
    .sort({ createdAt: -1 })
    .limit(LIMITS.HISTORY_ORDERS)
    .lean<OrderRecord[]>();
};

export const cancelOrder = async (
  deviceId: string,
  orderId: Types.ObjectId | string,
): Promise<OrderRecord | null> =>
  Order.findOneAndUpdate(
    {
      _id: orderId,
      deviceId,
      status: "placed",
    },
    {
      $set: { status: "cancelled" },
    },
    {
      new: true,
    },
  ).lean<OrderRecord>();

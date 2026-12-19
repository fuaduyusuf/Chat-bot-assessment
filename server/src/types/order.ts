import type { ORDER_STATUS_VALUES } from "../utils/constants";
import type { CartLine } from "./chat";
import type { Types } from "mongoose";

export type OrderStatus = (typeof ORDER_STATUS_VALUES)[number];

export interface OrderData {
  deviceId: string;
  orderNumber: string;
  items: CartLine[];
  total: number; // whole naira
  status: OrderStatus;
  scheduledFor: Date | null;
  email: string | null;
  paidPaymentReference: string | null;
  paymentReferences: string[]; // one per payment attempt
  duplicatePaymentReferences: string[]; // extra successful payments, flagged for refund
  paidAt: Date | null;
  createdAt?: Date;
  updatedAt?: Date;
}

export type OrderRecord = OrderData & { _id: Types.ObjectId };

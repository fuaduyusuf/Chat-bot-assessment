import { randomUUID } from "node:crypto";
import Order from "../models/order.model";
import type { InitializePaymentResult } from "../types/payment";
import { EMAIL_REGEX } from "../utils/constants";
import createError from "../utils/createError";
import { initializePaystackTransaction } from "../utils/paystack";
import { expireStaleOrders } from "./order.service";

export const initializeOrderPayment = async (
  deviceId: string,
  orderNumber: string,
  email: string,
): Promise<InitializePaymentResult> => {
  const normalizedEmail = email.trim().toLowerCase();

  if (!EMAIL_REGEX.test(normalizedEmail)) {
    throw createError("Please provide a valid email address.", 400);
  }

  await expireStaleOrders(deviceId);

  const order = await Order.findOne({
    deviceId,
    orderNumber,
    status: "placed",
  });

  if (!order) {
    throw createError(
      "This order could not be found or is no longer awaiting payment.",
      404,
    );
  }

  const amount = order.total * 100;

  if (!Number.isSafeInteger(amount) || amount <= 0) {
    throw createError("Invalid order amount.", 400);
  }

  // Generate a unique reference for this payment attempt.
  const reference = `order-${randomUUID()}`;

  // Save the email and reference before contacting Paystack.
  order.email = normalizedEmail;
  order.paymentReferences.push(reference);

  await order.save();

  const transaction = await initializePaystackTransaction(
    normalizedEmail,
    amount,
    reference,
    order.orderNumber,
  );

  if (transaction.reference !== reference) {
    throw createError(
      "The payment provider returned an unexpected reference.",
      502,
    );
  }

  return {
    authorizationUrl: transaction.authorization_url,
    reference: transaction.reference,
    orderNumber: order.orderNumber,
  };
};

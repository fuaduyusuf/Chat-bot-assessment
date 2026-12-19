import Order from "../models/order.model";
import type { PaystackVerifyResponse } from "../types/payment";
import createError from "../utils/createError";
import { verifyPaystackTransaction } from "../utils/paystack";
import { addPaymentConfirmationMessage } from "./message.service";

export type PaymentVerificationResult = {
  status: "paid" | "already_paid" | "duplicate_payment" | "manual_review";
  orderNumber: string;
  message: string;
};

export const verifyOrderPayment = async (
  deviceId: string,
  reference: string,
): Promise<PaymentVerificationResult> => {
  if (!reference || reference.length > 128) {
    throw createError("Invalid payment reference.", 400);
  }

  // Find the order belonging to this device and payment attempt.
  const order = await Order.findOne({
    deviceId,
    paymentReferences: reference,
  });

  if (!order) {
    throw createError("Payment reference not found for this device.", 404);
  }

  // Always verify directly with Paystack.
  const transaction: PaystackVerifyResponse =
    await verifyPaystackTransaction(reference);

  // Never trust the callback query parameters alone.
  if (
    transaction.reference !== reference ||
    transaction.status !== "success" ||
    transaction.amount !== order.total * 100 ||
    transaction.currency !== "NGN"
  ) {
    throw createError(
      "Payment could not be verified. Please contact support if you were charged.",
      400,
    );
  }

  const paidAt =
    transaction.paid_at && !Number.isNaN(Date.parse(transaction.paid_at))
      ? new Date(transaction.paid_at)
      : new Date();

  // Atomic transition: only one successful payment attempt can pay the order.
  const updatedOrder = await Order.findOneAndUpdate(
    {
      _id: order._id,
      status: "placed",
      paymentReferences: reference,
    },
    {
      $set: {
        status: "paid",
        paidAt,
        paidPaymentReference: reference,
      },
    },
    { new: true },
  );

  if (updatedOrder) {
    await addPaymentConfirmationMessage(deviceId, updatedOrder.orderNumber);

    return {
      status: "paid",
      orderNumber: updatedOrder.orderNumber,
      message: "Your payment was successful. Your order is confirmed.",
    };
  }

  // Another verification request or webhook may have updated the order.
  const latestOrder = await Order.findById(order._id);

  if (!latestOrder) {
    throw createError("Order could not be found.", 404);
  }

  // Same successful reference: this is a harmless repeated request.
  if (
    latestOrder.status === "paid" &&
    latestOrder.paidPaymentReference === reference
  ) {
    await addPaymentConfirmationMessage(deviceId, latestOrder.orderNumber);

    return {
      status: "already_paid",
      orderNumber: latestOrder.orderNumber,
      message: "This order has already been paid for.",
    };
  }

  // A different reference succeeded after this order was already paid.
  if (latestOrder.status === "paid") {
    await Order.updateOne(
      { _id: latestOrder._id },
      { $addToSet: { duplicatePaymentReferences: reference } },
    );

    return {
      status: "duplicate_payment",
      orderNumber: latestOrder.orderNumber,
      message:
        "Another successful payment was detected for this order. It requires review.",
    };
  }

  // A successful charge against a cancelled or expired order needs review.
  await Order.updateOne(
    { _id: latestOrder._id },
    { $addToSet: { duplicatePaymentReferences: reference } },
  );

  return {
    status: "manual_review",
    orderNumber: latestOrder.orderNumber,
    message:
      "Payment was successful, but this order is no longer awaiting payment. Please contact support.",
  };
};

import type { RequestHandler } from "express";
import { createHmac, timingSafeEqual } from "node:crypto";
import Order from "../models/order.model";
import { env } from "../config/env";
import { logger } from "../utils/logger";
import { verifyPaystackTransaction } from "../utils/paystack";

interface PaystackWebhookEvent {
  event?: string;
  data?: {
    reference?: string;
    status?: string;
  };
}

export const handlePaystackWebhook: RequestHandler = async (req, res, next) => {
  try {
    // Ensure the original raw request body is available.
    if (!Buffer.isBuffer(req.body)) {
      res.status(400).json({ success: false });
      return;
    }

    //Validate Paystack's webhook signature.
    const signature = req.get("x-paystack-signature");
    if (!signature || !/^[a-f0-9]{128}$/i.test(signature)) {
      res.status(401).json({ success: false });
      return;
    }
    const expectedSignature = createHmac("sha512", env.paystackSecretKey)
      .update(req.body)
      .digest();

    const receivedSignature = Buffer.from(signature, "hex");

    if (
      receivedSignature.length !== expectedSignature.length ||
      !timingSafeEqual(receivedSignature, expectedSignature)
    ) {
      res.status(401).json({ success: false });
      return;
    }

    //Parse the verified webhook payload.
    let event: PaystackWebhookEvent;
    try {
      event = JSON.parse(req.body.toString("utf8")) as PaystackWebhookEvent;
    } catch {
      res.status(400).json({ success: false });
      return;
    }

    //Ignore events that are not successful charges.
    if (
      event.event !== "charge.success" ||
      !event.data?.reference ||
      event.data.status !== "success"
    ) {
      res.sendStatus(200);
      return;
    }
    const { reference } = event.data;

    //Find the order associated with this payment reference.
    const order = await Order.findOne({
      paymentReferences: reference,
    });

    if (!order) {
      logger.warn("Paystack webhook received an unknown reference");
      res.sendStatus(200);
      return;
    }

    //Independently verify the transaction with Paystack.
    const transaction = await verifyPaystackTransaction(reference);

    if (
      transaction.reference !== reference ||
      transaction.status !== "success" ||
      transaction.amount !== order.total * 100 ||
      transaction.currency !== "NGN"
    ) {
      logger.warn("Paystack transaction verification did not match order");
      res.sendStatus(200);
      return;
    }

    const paidAt =
      transaction.paid_at && !Number.isNaN(Date.parse(transaction.paid_at))
        ? new Date(transaction.paid_at)
        : new Date();

    //Atomically mark the order as paid.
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

    //Handle repeated events and additional successful payments.
    if (!updatedOrder) {
      const latestOrder = await Order.findById(order._id);

      if (!latestOrder) {
        logger.warn("Order not found during webhook processing");
        res.sendStatus(200);
        return;
      }

      // Same reference was already processed.
      if (
        latestOrder.status === "paid" &&
        latestOrder.paidPaymentReference === reference
      ) {
        res.sendStatus(200);
        return;
      }

      // Different successful payment or payment after cancellation/expiry.
      await Order.updateOne(
        { _id: latestOrder._id },
        {
          $addToSet: {
            duplicatePaymentReferences: reference,
          },
        },
      );
    }

    //Acknowledge successful processing.
    res.sendStatus(200);
  } catch (error) {
    next(error);
  }
};

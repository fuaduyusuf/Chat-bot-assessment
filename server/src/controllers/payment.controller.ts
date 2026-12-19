import type { RequestHandler } from "express";
import asyncHandler from "../utils/asyncHandler";
import { verifyOrderPayment } from "../services/payment-verification.service";
import createError from "../utils/createError";

export const verifyPayment: RequestHandler = asyncHandler(async (_req, res) => {
  const { reference } = _req.body as { reference?: unknown };
  const deviceId = res.locals.deviceId as string;

  if (
    typeof reference !== "string" ||
    !reference.trim() ||
    reference.length > 128
  ) {
    throw createError("A valid payment reference is required.", 400);
  }
  const result = await verifyOrderPayment(deviceId, reference.trim());
  res.status(200).json({
    success: true,
    data: result,
  });
});

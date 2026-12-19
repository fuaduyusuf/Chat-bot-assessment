import type { RequestHandler } from "express";
import { DEVICE_ID_REGEX } from "../utils/constants";
import { AppError } from "../utils/createError";

/** Reads and validates the x-device-id header, then exposes it as res.locals.deviceId. */
export const deviceSession: RequestHandler = (req, res, next) => {
  const deviceId = req.get("x-device-id");
  if (!deviceId || !DEVICE_ID_REGEX.test(deviceId)) {
    next(new AppError("Missing or invalid device id", 400));
    return;
  }
  res.locals.deviceId = deviceId;
  next();
};

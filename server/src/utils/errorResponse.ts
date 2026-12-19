import type { Response } from "express";

const errorResponse = (
  res: Response,
  statusCode: number,
  message: string,
): Response =>
  res.status(statusCode).json({ success: false, message, data: null });

export default errorResponse;

import type { Response } from "express";

const successResponse = <T>(
  res: Response,
  statusCode: number,
  message: string,
  data: T | null = null,
): Response => res.status(statusCode).json({ success: true, message, data });

export default successResponse;

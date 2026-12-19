import type { ErrorRequestHandler, RequestHandler } from "express";
import { AppError } from "../utils/createError";
import errorResponse from "../utils/errorResponse";
import { logger } from "../utils/logger";

export const notFound: RequestHandler = (_req, res) => {
  errorResponse(res, 404, "Route not found");
};

export const errorHandler: ErrorRequestHandler = (error, _req, res, _next) => {
  if (error instanceof AppError) {
    errorResponse(res, error.statusCode, error.message);
    return;
  }

  const status: unknown = error?.status;
  if (status === 413) {
    errorResponse(res, 413, "Request body too large");
    return;
  }
  if (typeof status === "number" && status >= 400 && status < 500) {
    errorResponse(res, 400, "Invalid request body");
    return;
  }
  logger.error(error);
  errorResponse(res, 500, "Something went wrong. Please try again.");
};

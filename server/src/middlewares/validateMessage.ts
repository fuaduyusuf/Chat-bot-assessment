import type { RequestHandler } from "express";
import {
  CONTROL_CHARS_REGEX,
  MAX_MESSAGE_LENGTH,
  ZERO_WIDTH_REGEX,
} from "../utils/constants";
import { AppError } from "../utils/createError";

// Checks the chat message in the request body and replaces it with a cleaned version.
export const validateMessage: RequestHandler = (req, _res, next) => {
  const raw: unknown = req.body?.message;

  if (typeof raw !== "string") {
    next(new AppError("message must be text", 400));
    return;
  }

  const trimmed = raw.trim();
  if (CONTROL_CHARS_REGEX.test(trimmed)) {
    next(new AppError("message contains invalid characters", 400));
    return;
  }

  const message = trimmed
    .normalize("NFKC")
    .replace(ZERO_WIDTH_REGEX, "")
    .replace(/\s+/g, " ")
    .trim();

  if (message.length === 0) {
    next(new AppError("message cannot be empty", 400));
    return;
  }
  if (message.length > MAX_MESSAGE_LENGTH) {
    next(
      new AppError(
        `message must be at most ${MAX_MESSAGE_LENGTH} characters`,
        400,
      ),
    );
    return;
  }

  req.body.message = message;
  next();
};

export const MAX_QUANTITY = 20;

// Digits only, no leading zero, at most 9 digits. Rejects 0, 01, 1.5, -1, 1e3, abc.
export const POSITIVE_INTEGER = /^[1-9]\d{0,8}$/;

// Numbers with a special meaning. They
export const COMMANDS = {
  PLACE_ORDER: "1",
  CHECKOUT: "99",
  HISTORY: "98",
  CURRENT_ORDER: "97",
  CANCEL: "0",
} as const;

// The browser-generated device id: letters, digits, '-' and '_' only (safe to use as a database key).
export const DEVICE_ID_REGEX = /^[A-Za-z0-9_-]{16,64}$/;
export const MAX_MESSAGE_LENGTH = 100;

// ASCII control characters (including newlines and tabs): chat messages are single-line text.
export const CONTROL_CHARS_REGEX = /[\u0000-\u001F\u007F]/;

// Invisible characters that could make "1" look like "1" but not equal it.
export const ZERO_WIDTH_REGEX = /[\u200B-\u200D\u2060\uFEFF]/g;

export const CHAT_STATES = [
  "MAIN",
  "SELECT_ITEM",
  "SELECT_OPTION",
  "ENTER_QUANTITY",
  "ENTER_EMAIL",
] as const;

export const ORDER_STATUS_VALUES = [
  "placed",
  "paid",
  "cancelled",
  "expired",
] as const;

export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const LIMITS = {
  MAX_STORED_MESSAGES: 200,
  SESSION_IDLE_DAYS: 90,
  MAX_CART_LINES: 15,
  HISTORY_MESSAGES: 100,
  HISTORY_ORDERS: 50,
  UNPAID_ORDER_EXPIRY_MINUTES: 60,
} as const;

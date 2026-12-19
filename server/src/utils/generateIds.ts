import { randomBytes } from "node:crypto";

// No 0/O or 1/I, so an order number is easy to read out loud.
const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // 32 characters

export const generateOrderNumber = (): string => {
  let code = "";
  for (const byte of randomBytes(6)) {
    code += ALPHABET[byte % ALPHABET.length];
  }
  return `RC-${code}`;
};

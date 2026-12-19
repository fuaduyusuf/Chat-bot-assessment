import type { CartLine } from "../types/chat";

export const totalOf = (lines: CartLine[]): number =>
  lines.reduce((sum, line) => sum + line.unitPrice * line.quantity, 0);

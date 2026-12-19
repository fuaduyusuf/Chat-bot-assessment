import CartLine, { type CartLineData } from "../models/cartLine.model";
import { LIMITS, MAX_QUANTITY } from "../utils/constants";
import createError from "../utils/createError";

export type NewCartLine = Omit<CartLineData, "deviceId">;

export const getCart = async (deviceId: string): Promise<CartLineData[]> =>
  CartLine.find({ deviceId }).sort({ _id: 1 }).lean<CartLineData[]>();

// Adds a line, or adds to the existing line for the same item + option.
export const addToCart = async (
  deviceId: string,
  line: NewCartLine,
): Promise<void> => {
  const existing = await CartLine.findOne({
    deviceId,
    itemId: line.itemId,
    optionId: line.optionId,
  });

  if (existing) {
    if (existing.quantity + line.quantity > MAX_QUANTITY) {
      throw createError(
        `You can order at most ${MAX_QUANTITY} of the same item. You already have ${existing.quantity}.`,
        400,
      );
    }
    existing.quantity += line.quantity;
    await existing.save();
    return;
  }

  const lineCount = await CartLine.countDocuments({ deviceId });
  if (lineCount >= LIMITS.MAX_CART_LINES) {
    throw createError(
      `An order can have at most ${LIMITS.MAX_CART_LINES} different items.`,
      400,
    );
  }
  await CartLine.create({ deviceId, ...line });
};

export const clearCart = async (deviceId: string): Promise<void> => {
  await CartLine.deleteMany({ deviceId });
};

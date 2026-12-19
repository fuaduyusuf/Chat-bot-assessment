import Message, { type MessageData } from "../models/message.model";
import type { Sender } from "../types/chat";
import { LIMITS } from "../utils/constants";
import { MAIN_MENU } from "./chat.messages";

export interface NewMessage {
  sender: Sender;
  text: string;
}

// Stores new chat bubbles in the order given.
export const addMessages = async (
  deviceId: string,
  messages: NewMessage[],
): Promise<void> => {
  if (messages.length === 0) return;
  await Message.insertMany(
    messages.map((message) => ({ deviceId, ...message })),
  );
};

//The latest messages of a device, oldest first.
export const getRecentMessages = async (
  deviceId: string,
  limit: number = LIMITS.HISTORY_MESSAGES,
): Promise<MessageData[]> => {
  const messages = await Message.find({ deviceId })
    .sort({ _id: -1 }) // newest first, so limit() keeps the latest ones
    .limit(limit)
    .lean<MessageData[]>();
  return messages.reverse();
};

export const addPaymentConfirmationMessage = async (
  deviceId: string,
  orderNumber: string,
): Promise<void> => {
  const eventKey = `payment-confirmed:${orderNumber}`;

  const text =
    `Payment successful!\n\n` +
    `Your payment for order #${orderNumber} has been confirmed.\n` +
    `Thank you for your order!\n\n${MAIN_MENU}`;

  try {
    await Message.updateOne(
      { deviceId, eventKey },
      {
        $setOnInsert: {
          deviceId,
          sender: "bot",
          text,
          eventKey,
          createdAt: new Date(),
        },
      },
      { upsert: true },
    );
  } catch (error) {
    // Concurrent requests may race to create the same unique event.
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === 11000
    ) {
      return;
    }

    throw error;
  }
};

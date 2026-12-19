export type Sender = "bot" | "user";

export interface ChatMessage {
  sender: Sender;
  text: string;
  createdAt: string; // ISO date text, e.g. "2026-11-21T17:39:00.000Z"
}

export interface BotReply {
  text: string;
  paymentUrl?: string;
  orderNumber?: string;
}

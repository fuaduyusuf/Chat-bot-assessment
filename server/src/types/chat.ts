import type { SessionData } from "../models/session.model";
import { CHAT_STATES } from "../utils/constants";

export type ChatState = (typeof CHAT_STATES)[number];
export type Sender = "bot" | "user";
export interface StoredMessage {
  sender: Sender;
  text: string;
  createdAt: Date;
}
export interface CartLine {
  itemId: number;
  optionId: number;
  name: string;
  optionLabel: string;
  unitPrice: number;
  quantity: number;
}
export interface PlacedOrder {
  orderNumber: number;
  lines: CartLine[];
  total: number;
}
export interface Session {
  state: ChatState;
  itemId: number | null; // item the customer is currently choosing
  optionId: number | null; // option the customer is currently choosing
  cart: CartLine[];
  orders: PlacedOrder[];
}
export interface BotReply {
  text: string;
  paymentUrl?: string;
  orderNumber?: string;
}
export type Flow = Pick<SessionData, "state" | "itemId" | "optionId" | "email">;
export interface ConversationMessage {
  sender: Sender;
  text: string;
  createdAt: Date;
}

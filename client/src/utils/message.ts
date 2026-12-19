import type { ChatMessage, Sender } from "../types/chat";

export const createMessage = (sender: Sender, text: string): ChatMessage => ({
  sender,
  text,
  createdAt: new Date().toISOString(),
});

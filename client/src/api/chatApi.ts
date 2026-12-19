import type { BotReply, ChatMessage } from "../types/chat";
import { apiRequest } from "./http";

interface SendMessageData {
  reply: BotReply;
}

interface ConversationData {
  messages: ChatMessage[];
}

/** The saved conversation of this device. A first visit comes back with the welcome message. */
export async function getConversation(): Promise<ChatMessage[]> {
  const data = await apiRequest<ConversationData>("/api/chat/conversation");
  return data.messages;
}

export async function sendMessage(message: string): Promise<BotReply> {
  const data = await apiRequest<SendMessageData>("/api/chat/message", {
    method: "POST",
    body: JSON.stringify({ message }),
  });
  return data.reply;
}

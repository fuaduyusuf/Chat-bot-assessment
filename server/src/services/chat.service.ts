import type { BotReply, ConversationMessage, Flow } from "../types/chat";
import { createKeyedMutex } from "../utils/keyedMutex";
import { welcomeText } from "./chat.messages";
import { dispatchChatInput } from "./chat.dispatcher";
import { addMessages, getRecentMessages } from "./message.service";
import { getOrCreateSession, saveSessionState } from "./session.service";

//Ensures messages from the same device are processed sequentially.
const mutex = createKeyedMutex();

//Processes and persists one customer message and its bot reply.
const processMessage = async (
  deviceId: string,
  text: string,
): Promise<BotReply> => {
  const session = await getOrCreateSession(deviceId);

  const flow: Flow = {
    state: session.state,
    itemId: session.itemId,
    optionId: session.optionId,
    email: session.email ?? null,
  };

  const input = text.trim();
  const reply = await dispatchChatInput(deviceId, flow, input);
  await saveSessionState(deviceId, flow);

  await addMessages(deviceId, [
    { sender: "user", text: input },
    { sender: "bot", text: reply.text },
  ]);

  return reply;
};

// Handles one customer message at a time per device.
export const handleMessage = (
  deviceId: string,
  text: string,
): Promise<BotReply> =>
  mutex.run(deviceId, () => processMessage(deviceId, text));

// Retrieves the conversation
export const getConversation = (
  deviceId: string,
): Promise<ConversationMessage[]> =>
  mutex.run(deviceId, async () => {
    await getOrCreateSession(deviceId);
    let messages = await getRecentMessages(deviceId);

    if (messages.length === 0) {
      await addMessages(deviceId, [{ sender: "bot", text: welcomeText() }]);
      messages = await getRecentMessages(deviceId);
    }

    return messages.map(({ sender, text, createdAt }) => ({
      sender,
      text,
      createdAt,
    }));
  });

import Session, { type SessionData } from "../models/session.model";
import createError from "../utils/createError";

const DUPLICATE_KEY_ERROR = 11000;

// This device's session, created on its first visit.
export const getOrCreateSession = async (
  deviceId: string,
): Promise<SessionData> => {
  const find = () =>
    Session.findOneAndUpdate(
      { deviceId },
      { $setOnInsert: { deviceId } },
      { upsert: true, new: true, setDefaultsOnInsert: true },
    ).lean<SessionData>();

  try {
    const session = await find();
    if (session) return session;
  } catch (error) {
    if ((error as { code?: number }).code !== DUPLICATE_KEY_ERROR) {
      throw error;
    }

    const session = await find();
    if (session) return session;
  }

  throw createError("Could not load the chat session", 500);
};

// Saves the customer's conversation state and collected email.
export const saveSessionState = async (
  deviceId: string,
  fields: Pick<SessionData, "state" | "itemId" | "optionId" | "email">,
): Promise<void> => {
  await Session.updateOne({ deviceId }, { $set: fields });
};

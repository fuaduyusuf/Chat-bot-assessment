import * as chatService from "../services/chat.service";
import asyncHandler from "../utils/asyncHandler";
import successResponse from "../utils/successResponse";

//GET /api/chat/conversation
export const getConversation = asyncHandler(async (_req, res) => {
  const messages = await chatService.getConversation(res.locals.deviceId);
  return successResponse(res, 200, "Conversation retrieved successfully", {
    messages,
  });
});

// POST /api/chat/message
export const sendMessage = asyncHandler(async (req, res) => {
  const reply = await chatService.handleMessage(
    res.locals.deviceId,
    req.body.message,
  );
  return successResponse(res, 200, "Message processed successfully", { reply });
});

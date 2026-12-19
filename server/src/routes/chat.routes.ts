import { Router } from "express";
import * as chatController from "../controllers/chat.controller";
import { deviceSession } from "../middlewares/deviceSession";
import { validateMessage } from "../middlewares/validateMessage";

const router = Router();

router.use(deviceSession);
router.get("/conversation", chatController.getConversation);
router.post("/message", validateMessage, chatController.sendMessage);

export default router;

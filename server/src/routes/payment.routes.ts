import { Router } from "express";
import { verifyPayment } from "../controllers/payment.controller";
import { deviceSession } from "../middlewares/deviceSession";

const router = Router();

router.post("/verify", deviceSession, verifyPayment);

export default router;

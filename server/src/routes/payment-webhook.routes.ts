import { Router } from "express";
import express from "express";
import { handlePaystackWebhook } from "../controllers/payment-webhook.controller";

const router = Router();

router.post(
  "/",
  express.raw({ type: "application/json", limit: "10kb" }),
  handlePaystackWebhook,
);

export default router;

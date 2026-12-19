import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import { errorHandler, notFound } from "./middlewares/errorHandler";
import chatRoutes from "./routes/chat.routes";
import paymentRoutes from "./routes/payment.routes";
import paymentWebhookRoutes from "./routes/payment-webhook.routes";
import { logger } from "./utils/logger";

const app = express();
app.disable("x-powered-by");
app.use(helmet());

app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    methods: ["GET", "POST"],
    allowedHeaders: ["Content-Type", "x-device-id"],
  }),
);

// Request Logging (Morgan + Winston)
app.use(
  morgan("short", {
    stream: { write: (message: string) => logger.info(message.trim()) },
  }),
);

// Webhook must receive the original raw request body.
app.use("/api/payments/webhook", paymentWebhookRoutes);
app.use(express.json({ limit: "10kb" }));

// Health Check Endpoint
app.get("/api/health", (_req, res) => {
  res.json({ success: true, message: "API is running" });
});

// Route Mounting
app.use("/api/chat", chatRoutes);
app.use("/api/payments", paymentRoutes);

// Global Error Handlers
app.use(notFound);
app.use(errorHandler);

export default app;

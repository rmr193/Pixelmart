import path from "node:path";
import cors from "cors";
import express from "express";
import helmet from "helmet";
import { toNodeHandler } from "better-auth/node";
import { env } from "./config/env.js";
import { auth } from "./lib/auth.js";
import adminRoutes from "./routes/admin.js";
import aiRoutes from "./routes/ai.js";
import dashboardRoutes from "./routes/dashboard.js";
import downloadRoutes from "./routes/downloads.js";
import orderRoutes from "./routes/orders.js";
import paymentRoutes from "./routes/payments.js";
import productRoutes from "./routes/products.js";
import reviewRoutes from "./routes/reviews.js";
import sellerRoutes from "./routes/sellers.js";
import userRoutes from "./routes/users.js";

export function createApp() {
  const app = express();

  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: "cross-origin" },
    })
  );
  app.use(
    cors({
      origin: [env.clientUrl, env.betterAuthUrl],
      credentials: true,
    })
  );

  app.all("/api/auth/*splat", toNodeHandler(auth));

  app.use(express.json({ limit: "2mb" }));
  app.use("/uploads/public", express.static(path.resolve("uploads/public")));

  app.get("/health", (_req, res) => {
    res.json({ success: true, message: "PixelMart API is running." });
  });

  app.use("/api/products", productRoutes);
  app.use("/api/reviews", reviewRoutes);
  app.use("/api/orders", orderRoutes);
  app.use("/api/payments", paymentRoutes);
  app.use("/api/downloads", downloadRoutes);
  app.use("/api/users", userRoutes);
  app.use("/api/sellers", sellerRoutes);
  app.use("/api/dashboard", dashboardRoutes);
  app.use("/api/admin", adminRoutes);
  app.use("/api/ai", aiRoutes);

  app.use((_req, res) => {
    res.status(404).json({ success: false, message: "Route not found." });
  });

  app.use(
    (
      error: Error,
      _req: express.Request,
      res: express.Response,
      _next: express.NextFunction
    ) => {
      res.status(500).json({
        success: false,
        message: error.message || "Unexpected server error.",
      });
    }
  );

  return app;
}

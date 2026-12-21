import "dotenv/config";
import { pathToFileURL } from "node:url";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import { rateLimit } from "express-rate-limit";
import mongoose from "mongoose";
import { connectDB } from "./config/db.js";
import eventRoutes from "./routes/eventRoutes.js";
import budgetRoutes from "./routes/budgetRoutes.js";
import taskRoutes from "./routes/taskRoutes.js";
import { notFound } from "./middleware/notFound.js";
import { errorHandler } from "./middleware/errorHandler.js";

export function createApp() {
  const app = express();

  app.use(helmet());
  app.use(
    cors({
      origin: process.env.CORS_ORIGIN || "*",
    })
  );
  app.use(
    rateLimit({
      windowMs: Number(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000,
      max: Number(process.env.RATE_LIMIT_MAX) || 200,
      standardHeaders: true,
      legacyHeaders: false,
      message: {
        error: {
          message: "Too many requests, please try again later.",
        },
      },
    })
  );
  app.use(express.json({ limit: "1mb" }));

  app.get("/api/health", (_req, res) => {
    const dbState = mongoose.connection.readyState;
    const dbStatusMap = {
      0: "disconnected",
      1: "connected",
      2: "connecting",
      3: "disconnecting",
    };

    res.json({
      status: dbState === 1 ? "ok" : "degraded",
      service: "utsavly-mern-server",
      database: dbStatusMap[dbState] || "unknown",
      timestamp: new Date().toISOString(),
    });
  });

  app.use("/api/events", eventRoutes);
  app.use("/api/budget", budgetRoutes);
  app.use("/api/tasks", taskRoutes);

  app.use(notFound);
  app.use(errorHandler);

  return app;
}

const isDirectRun =
  Boolean(process.argv[1]) &&
  import.meta.url === pathToFileURL(process.argv[1]).href;

if (isDirectRun) {
  const PORT = Number(process.env.PORT) || 5000;

  connectDB()
    .then(() => {
      const app = createApp();

      app.listen(PORT, () => {
        console.log(`Utsavly Express server running on http://localhost:${PORT}`);
      });
    })
    .catch((err) => {
      console.error("Failed to connect to MongoDB:", err.message);
      process.exit(1);
    });
}
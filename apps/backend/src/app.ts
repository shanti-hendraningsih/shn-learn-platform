import cors from "cors";
import express, { type NextFunction, type Request, type Response } from "express";
import { env } from "./config/env";
import { rateLimitMiddleware } from "./middleware/rate-limit";
import { apiRouter } from "./routes";

export function createApp() {
  const app = express();

  const allowedOrigins = env.frontendUrl
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);

  app.use(
    cors({
      origin: allowedOrigins.length > 0 ? allowedOrigins : true,
      allowedHeaders: ["Content-Type", "Authorization"],
      methods: ["GET", "POST", "PATCH", "PUT", "DELETE", "OPTIONS"],
    })
  );

  app.use(express.json());

  app.use("/api", rateLimitMiddleware, apiRouter);

  app.use((_req, res) => {
    res.status(404).json({ error: "Endpoint tidak ditemukan." });
  });

  app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    console.error("Unhandled backend error:", err);
    res.status(500).json({
      error: "Terjadi kesalahan internal pada server.",
    });
  });

  return app;
}

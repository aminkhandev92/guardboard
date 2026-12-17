import dotenv from "dotenv";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

dotenv.config({
  path: resolve(dirname(fileURLToPath(import.meta.url)), "../../../.env"),
});

import express from "express";
import {
  defineConfig,
  hashPassword,
  successResponse,
  validateConfig,
  createLogger,
} from "@aminkhan92/guardkit";
import {
  authenticateBearerToken,
  compressResponses,
} from "@aminkhan92/guardkit/express";
import { applySecurity } from "@aminkhan92/guardkit/security";
import { createAuthRouter } from "./authRouter.js";
import { taskRouter } from "./taskRouter.js";

const jwtSecret = process.env.GUARDBOARD_JWT_SECRET;
const adminEmail = process.env.GUARDBOARD_ADMIN_EMAIL;
const adminPassword = process.env.GUARDBOARD_ADMIN_PASSWORD;

if (!jwtSecret || Buffer.byteLength(jwtSecret, "utf8") < 32) {
  throw new Error("GUARDBOARD_JWT_SECRET must be at least 32 bytes long.");
}

if (!adminEmail || !adminPassword || adminPassword.length < 8) {
  throw new Error(
    "Set GUARDBOARD_ADMIN_EMAIL and a password of at least 8 characters.",
  );
}

const adminPasswordHash = await hashPassword(adminPassword);

const config = defineConfig({
  security: {
    headers: true,
    cors: {
      origins: ["http://localhost:5173"],
    },
    rateLimit: {
      maxRequests: 120,
      windowMs: 60_000,
    },
    maxBodyBytes: 1_048_576,
  },
});

validateConfig(config);

const app = express();

const logger = createLogger({
  service: "guardboard-api",
  redactKeys: ["authorization", "token", "password", "secret"],
});

app.use((req, res, next) => {
  const startedAt = Date.now();

  res.on("finish", () => {
    logger.info("HTTP request", {
      method: req.method,
      path: req.path,
      statusCode: res.statusCode,
      durationMs: Date.now() - startedAt,
    });
  });

  next();
});

app.use(compressResponses());
applySecurity(app, config.security);

app.get("/api/health", (_req, res) => {
  res.json(successResponse({ status: "ok" }));
});

app.use(
  "/api/auth",
  createAuthRouter({
    adminEmail,
    adminPasswordHash,
    jwtSecret,
  }),
);

app.use(
  "/api/tasks",
  authenticateBearerToken({ secret: () => jwtSecret }),
  taskRouter,
);

const port = Number(process.env.PORT ?? 3001);

app.listen(port, () => {
  logger.info("API listening", { port });
});

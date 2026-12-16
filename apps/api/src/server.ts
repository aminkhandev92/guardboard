import express from "express";
import {
  defineConfig,
  successResponse,
  validateConfig,
} from "@aminkhan92/guardkit";
import { compressResponses } from "@aminkhan92/guardkit/express";
import { applySecurity } from "@aminkhan92/guardkit/security";

import { taskRouter } from "./taskRouter.js";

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

app.use(compressResponses());
applySecurity(app, config.security);

app.use("/api/tasks", taskRouter);

app.get("/api/health", (_req, res) => {
  res.json(successResponse({ status: "ok" }));
});

const port = Number(process.env.PORT ?? 3001);

app.listen(port, () => {
  console.log(`GuardBoard API listening at http://localhost:${port}`);
});

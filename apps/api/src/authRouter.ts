import express from "express";
import {
  createToken,
  errorResponse,
  successResponse,
  verifyPassword,
} from "@aminkhan92/guardkit";
import { validateBody } from "@aminkhan92/guardkit/express";

const loginSchema = {
  email: {
    type: "email",
    required: true,
    max: 254,
    trim: true,
  },
  password: {
    type: "string",
    required: true,
    min: 8,
    max: 128,
  },
} as const;

type AuthRouterOptions = {
  adminEmail: string;
  adminPasswordHash: string;
  jwtSecret: string;
};

export function createAuthRouter(options: AuthRouterOptions) {
  const router = express.Router();

  router.post("/login", validateBody(loginSchema), async (req, res) => {
    const { email, password } = req.body as {
      email: string;
      password: string;
    };

    const emailMatches =
      email.toLowerCase() === options.adminEmail.toLowerCase();
    const passwordMatches = await verifyPassword(
      password,
      options.adminPasswordHash,
    );

    if (!emailMatches || !passwordMatches) {
      res
        .status(401)
        .json(
          errorResponse(
            "INVALID_CREDENTIALS",
            "Email or password is incorrect.",
          ),
        );
      return;
    }

    const expiresInSeconds = 60 * 60;
    const accessToken = await createToken({
      subject: "guardboard-admin",
      secret: options.jwtSecret,
      expiresInSeconds,
      roles: ["admin"],
      permissions: ["tasks:read", "tasks:write", "tasks:delete"],
    });

    res.json(
      successResponse({
        accessToken,
        tokenType: "Bearer",
        expiresInSeconds,
        user: {
          id: "guardboard-admin",
          email: options.adminEmail,
          displayName: "GuardBoard Admin",
          roles: ["admin"],
        },
      }),
    );
  });

  return router;
}

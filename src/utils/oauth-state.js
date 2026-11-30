import { randomBytes, timingSafeEqual } from "node:crypto";
import jwt from "jsonwebtoken";

import { env } from "../config/config.js";

const STATE_AUDIENCE = "google-oauth-state";
const STATE_ISSUER = "plataforma-eventos-backend";

export function createOAuthState() {
  const state = randomBytes(32).toString("hex");

  const token = jwt.sign(
    { state },
    env.JWT_SECRET,
    {
      algorithm: "HS256",
      expiresIn: "10m",
      audience: STATE_AUDIENCE,
      issuer: STATE_ISSUER
    }
  );

  return { state, token };
}

export function verifyOAuthState(token, receivedState) {
  if (
    typeof token !== "string" ||
    typeof receivedState !== "string" ||
    !/^[a-f0-9]{64}$/.test(receivedState)
  ) {
    return false;
  }

  try {
    const payload = jwt.verify(token, env.JWT_SECRET, {
      algorithms: ["HS256"],
      audience: STATE_AUDIENCE,
      issuer: STATE_ISSUER
    });

    if (
      !payload ||
      typeof payload !== "object" ||
      !Number.isInteger(payload.exp) ||
      typeof payload.state !== "string" ||
      !/^[a-f0-9]{64}$/.test(payload.state)
    ) {
      return false;
    }

    const expected = Buffer.from(payload.state, "hex");
    const received = Buffer.from(receivedState, "hex");

    return timingSafeEqual(expected, received);
  } catch {
    return false;
  }
}
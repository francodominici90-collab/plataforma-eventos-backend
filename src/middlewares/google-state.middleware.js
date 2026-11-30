import { env } from "../config/config.js";

import {
  createOAuthState,
  verifyOAuthState
} from "../utils/oauth-state.js";

const COOKIE_NAME = "googleOAuthState";

const cookieOptions = {
  httpOnly: true,
  sameSite: "lax",
  secure: env.NODE_ENV === "production",
  path: "/api/sessions/google"
};

export function prepareGoogleState(req, res, next) {
  if (!env.GOOGLE_ENABLED) {
    return res.status(503).json({
      status: "error",
      message: "El inicio de sesión con Google no está configurado"
    });
  }

  try {
    const { state, token } = createOAuthState();

    res.cookie(COOKIE_NAME, token, {
      ...cookieOptions,
      maxAge: 10 * 60 * 1000
    });

    req.googleOAuthState = state;

    return next();
  } catch (error) {
    console.error(
      "No se pudo iniciar la autenticación con Google:",
      error.message
    );

    return res.status(500).json({
      status: "error",
      message: "No se pudo iniciar la autenticación con Google"
    });
  }
}

export function validateGoogleState(req, res, next) {
  if (!env.GOOGLE_ENABLED) {
    return res.status(503).json({
      status: "error",
      message: "El inicio de sesión con Google no está configurado"
    });
  }

  const token = req.cookies?.[COOKIE_NAME];
  const receivedState = req.query.state;

  res.clearCookie(COOKIE_NAME, cookieOptions);

  if (!verifyOAuthState(token, receivedState)) {
    return res.status(401).json({
      status: "error",
      message: "La solicitud de autenticación con Google es inválida o venció"
    });
  }

  return next();
}
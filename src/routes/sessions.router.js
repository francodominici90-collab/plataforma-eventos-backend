import { Router } from "express";

import {
  getSessionStatus,
  register,
  login,
  current,
  logout
} from "../controllers/sessions.controller.js";

import {
  authenticate,
  startGoogleAuthentication
} from "../middlewares/passport.middleware.js";

import {
  prepareGoogleState,
  validateGoogleState
} from "../middlewares/google-state.middleware.js";

const router = Router();

router.get("/", getSessionStatus);

router.post(
  "/register",
  authenticate("register"),
  register
);

router.post(
  "/login",
  authenticate("login"),
  login
);

router.get(
  "/current",
  authenticate("current"),
  current
);

router.post("/logout", logout);

router.get(
  "/google",
  prepareGoogleState,
  startGoogleAuthentication
);

router.get(
  "/google/callback",
  validateGoogleState,
  authenticate("google"),
  login
);

export default router;
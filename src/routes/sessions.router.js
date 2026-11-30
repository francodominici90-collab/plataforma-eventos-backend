import { Router } from "express";

import {
  getSessionStatus,
  register,
  login,
  current,
  logout
} from "../controllers/sessions.controller.js";

import { authenticate } from "../middlewares/passport.middleware.js";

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

export default router;
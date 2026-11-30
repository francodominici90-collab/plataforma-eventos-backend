import express from "express";
import cookieParser from "cookie-parser";
import passport from "passport";

import { configurePassport } from "./config/passport.config.js";

import healthRoutes from "./routes/health.router.js";
import eventsRouter from "./routes/events.router.js";
import sessionsRouter from "./routes/sessions.router.js";

const app = express();

configurePassport();

app.use(express.json());
app.use(cookieParser());
app.use(passport.initialize());

app.use("/api/health", healthRoutes);
app.use("/api/events", eventsRouter);
app.use("/api/sessions", sessionsRouter);

export default app;
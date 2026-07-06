import express from "express";
import cors from "cors";
import { loggerMiddleware } from "./middleware/loggermidleware";
import { errorHandler } from "./middleware/errorhandler";
import { authenticate } from "./middleware/authmiddleware";
import { auth } from "./utils/auth";
import { fromNodeHeaders, toNodeHandler } from "better-auth/node";

export const app = express();

app.use(
  cors({
    origin: ["http://localhost:3000", process.env.CLIENT_ORIGIN!],
    methods: ["GET", "POST", "PUT", "DELETE"],
  }),
);

app.all("/api/auth/*splat", toNodeHandler(auth));

app.use(express.json());

app.use(loggerMiddleware);

app.get("/", (req, res) => {
  res.send("Hello World!");
});

app.get("/api/me", authenticate, (req, res) => {
  return res.status(200).json({ user: req.session?.user });
});

app.use(errorHandler);

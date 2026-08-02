import express from "express";
import cors from "cors";
import { loggerMiddleware } from "./middleware/loggermidleware";
import { errorHandler } from "./middleware/errorhandler";
import { authenticate } from "./middleware/authmiddleware";
import { auth } from "./utils/auth";
import { toNodeHandler } from "better-auth/node";
import slotRoute from "./modules/slots/slot.route";
import serviceRoute from "./modules/service/service.route";
import bookingRoute from "./modules/booking/booking.route";

export const app = express();

app.use(
  cors({
    origin: ["http://localhost:3000", process.env.CLIENT_ORIGIN!],
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
    credentials: true,
  }),
);

app.use(loggerMiddleware);

app.all("/api/auth/*splat", toNodeHandler(auth));

app.use(express.json());

app.get("/", (req, res) => {
  res.send("Hello World!");
});

app.get("/api/me", authenticate, (req, res) => {
  return res.status(200).json({ user: req.session?.user });
});

app.use("/api/slot", slotRoute);
app.use("/api/service", serviceRoute);
app.use("/api/booking", bookingRoute);

app.use(errorHandler);

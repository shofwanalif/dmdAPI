import express from "express";
import cors from "cors";
import { loggerMiddleware } from "./middleware/loggermidleware";

export const app = express();

app.use(
  cors({
    origin: ["http://localhost:3000", process.env.CLIENT_ORIGIN!],
    methods: ["GET", "POST", "PUT", "DELETE"],
  }),
);
app.use(express.json());

app.use(loggerMiddleware);

app.get("/", (req, res) => {
  res.send("Hello World!");
});

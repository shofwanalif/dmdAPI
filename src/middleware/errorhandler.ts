import { Request, Response, NextFunction } from "express";
import { logger } from "../config/logger";

export function errorHandler(
  err: Error,
  req: Request,
  res: Response,
  next: NextFunction,
) {
  logger.error(
    {
      err,
      method: req.method,
      url: req.originalUrl,
    },
    "request failed",
  );

  res.status(500).json({ message: "Internal server error" });
}

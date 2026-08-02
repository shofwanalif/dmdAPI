import { Request, Response, NextFunction } from "express";
import {
  SlotNotFoundError,
  SlotInactiveError,
  ServiceNotFoundError,
  ServiceTypeMismatchError,
  SlotConflictError,
  BookingCodeGenerationError,
  BookingNotFoundError,
} from "../utils/domain-errors";
import { logger } from "../config/logger";

const DOMAIN_ERROR_MAP = [
  {
    types: [SlotNotFoundError, ServiceNotFoundError, BookingNotFoundError],
    status: 404,
  },
  { types: [ServiceTypeMismatchError, SlotInactiveError], status: 400 },
  { types: [SlotConflictError], status: 409 },
  { types: [BookingCodeGenerationError], status: 500 },
];

export function errorHandler(
  err: Error,
  req: Request,
  res: Response,
  next: NextFunction,
) {
  const matched = DOMAIN_ERROR_MAP.find((entry) =>
    entry.types.some((ErrorType) => err instanceof ErrorType),
  );

  if (matched) {
    logger.warn(
      { err, method: req.method, url: req.originalUrl },
      "request failed with known error",
    );
    return res.status(matched.status).json({ message: err.message });
  }

  logger.error(
    { err, method: req.method, url: req.originalUrl },
    "request failed",
  );
  return res.status(500).json({ message: "Internal server error" });
}

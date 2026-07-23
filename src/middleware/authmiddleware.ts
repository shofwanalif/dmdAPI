import { Request, Response, NextFunction } from "express";
import { fromNodeHeaders } from "better-auth/node";
import { auth } from "../utils/auth";
import { logger } from "better-auth";

export async function authenticate(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const session = await auth.api.getSession({
      headers: fromNodeHeaders(req.headers),
    });

    if (!session) {
      logger.error("Authentication Error", {
        message: "unauthorized",
      });
      return res.status(401).json({
        error: "unauthorized",
        message: "login to access this resource",
      });
    }

    req.session = session;
    next();
  } catch (error) {
    logger.error("Authentication Error", {
      message: (error as Error).message,
    });

    return res.status(400).json({ error: "Bad request" });
  }
}

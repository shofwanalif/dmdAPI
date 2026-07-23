import { ZodSchema } from "zod";
import { Request, Response, NextFunction } from "express";

export const validate =
  (schema: ZodSchema) => (req: Request, res: Response, next: NextFunction) => {
    const result = schema.safeParse(req.body);

    if (!result.success) {
      console.log(
        "ZOD RAW ISSUES:",
        JSON.stringify(result.error.issues, null, 2),
      ); // sementara
      return res.status(400).json({
        error: "Validation Error",
        details: result.error.flatten().fieldErrors,
      });
    }

    req.body = result.data;
    next();
  };

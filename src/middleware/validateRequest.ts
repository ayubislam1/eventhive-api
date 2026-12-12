import { NextFunction, Request, Response } from "express";
import { ZodType } from "zod";
import { AppError } from "../utils/AppError";

type RequestPart = "body" | "params";

const validateRequest = (schema: ZodType, part: RequestPart = "body") => {
  return (req: Request, res: Response, next: NextFunction) => {
    const result = schema.safeParse(req[part] ?? {});
    if (!result.success) {
      const errors = result.error.issues.map((issue) => ({
        field: issue.path.map(String).join(".") || part,
        message: issue.message,
      }));
      return next(new AppError(400, "Validation Error", errors));
    }
    if (part === "body") {
      req.body = result.data;
    }
    next();
  };
};

export { validateRequest };

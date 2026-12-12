import { Request, Response, NextFunction } from "express";
import { AppError } from "../utils/AppError";

const badInputCodes = [
  "22P02",
  "22003",
  "22007",
  "22008",
  "23502",
  "23503",
  "23514",
];

const errorHandler = (
  err: any,
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      success: false,
      message: err.message,
      ...(err.errors && { errors: err.errors }),
    });
  }

  if (err?.type === "entity.parse.failed") {
    return res
      .status(400)
      .json({ success: false, message: "Invalid JSON body" });
  }

  if (err?.code === "23505") {
    return res
      .status(409)
      .json({ success: false, message: "Resource already exists" });
  }

  if (badInputCodes.includes(err?.code)) {
    return res.status(400).json({ success: false, message: "Invalid input" });
  }

  console.error(err);
  res.status(500).json({ success: false, message: "Internal Server Error" });
};

const notFoundHandler = (req: Request, res: Response) => {
  res.status(404).json({ success: false, message: "Route not found" });
};

export { errorHandler, notFoundHandler };

import { Request, Response, NextFunction } from "express";
import fs from "fs";

const loggerMiddleware = (req: Request, res: Response, next: NextFunction) => {
  const timestamp = new Date().toISOString();
  const logMessage = `[${timestamp}] | ${req.method} | ${req.url}`;
  if (!process.env.VERCEL) {
    fs.appendFile("request_logs.txt", logMessage + "\n", (err) => {
      if (err) console.error("Error writing to log file", err);
    });
  }
  console.log(logMessage);
  next();
};
export { loggerMiddleware };

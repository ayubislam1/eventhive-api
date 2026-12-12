import { Request, Response, NextFunction } from "express";
import fs from "fs";

const loggerMiddleware = (req: Request, res: Response, next: NextFunction) => {
  const timestamp = new Date().toISOString();
  const logMessage = `[${timestamp}] | ${req.method} | ${req.url}`;
  const logFilePath = "request_logs.txt";
  fs.appendFile(logFilePath, logMessage + "\n", (err) => {
    if (err) console.error("Error writing to log file", err);
  });
  console.log(logMessage);
  next();
};
export { loggerMiddleware };

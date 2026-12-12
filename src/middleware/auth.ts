import { NextFunction, Request, Response } from "express";
import jwt, { JwtPayload } from "jsonwebtoken";
import { pool } from "../db";
import { config } from "../config";
import { Role } from "../types";
import { AppError } from "../utils/AppError";

const isRole = (value: unknown): value is Role =>
  value === "attendee" || value === "organizer";

const authMiddleware = (...roles: Role[]) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    const authHeader = req.headers.authorization;
    if (!authHeader) {
      return next(new AppError(401, "Authorization header missing"));
    }

    const token = authHeader.startsWith("Bearer ")
      ? authHeader.slice(7).trim()
      : authHeader.trim();
    if (!token) {
      return next(new AppError(401, "Invalid or expired token"));
    }

    let decoded: JwtPayload;
    try {
      const verified = jwt.verify(token, config.jwtSecret);
      if (typeof verified === "string") {
        return next(new AppError(401, "Invalid or expired token"));
      }
      decoded = verified;
    } catch {
      return next(new AppError(401, "Invalid or expired token"));
    }

    if (!Number.isInteger(decoded.id) || !isRole(decoded.role)) {
      return next(new AppError(401, "Invalid or expired token"));
    }

    const result = await pool.query(`SELECT id FROM users WHERE id = $1`, [
      decoded.id,
    ]);
    if (result.rows.length === 0) {
      return next(new AppError(401, "User not found"));
    }

    if (roles.length > 0 && !roles.includes(decoded.role)) {
      return next(
        new AppError(403, "You do not have permission to perform this action"),
      );
    }

    req.user = { id: decoded.id, role: decoded.role };
    next();
  };
};

export { authMiddleware };

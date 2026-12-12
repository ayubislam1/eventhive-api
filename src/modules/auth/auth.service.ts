import bcrypt from "bcrypt";
import jwt, { SignOptions } from "jsonwebtoken";
import { pool } from "../../db";
import { config } from "../../config";
import { AppError } from "../../utils/AppError";
import { LoginPayload, SignupPayload } from "./auth.interface";

const signupUser = async (payload: SignupPayload) => {
  const existing = await pool.query(
    `SELECT id FROM users WHERE LOWER(email) = LOWER($1)`,
    [payload.email],
  );
  if (existing.rows.length > 0) {
    throw new AppError(409, "Email is already registered");
  }

  const hashedPassword = await bcrypt.hash(payload.password, 10);
  const result = await pool.query(
    `INSERT INTO users (name, email, password, role) VALUES ($1, $2, $3, $4) RETURNING id, name, email, role, created_at, updated_at`,
    [
      payload.name,
      payload.email,
      hashedPassword,
      payload.role ?? "attendee",
    ],
  );
  return result.rows[0];
};

const loginUser = async (payload: LoginPayload) => {
  const result = await pool.query(
    `SELECT * FROM users WHERE LOWER(email) = LOWER($1)`,
    [payload.email],
  );
  const user = result.rows[0];
  const passwordMatch = user
    ? await bcrypt.compare(payload.password, user.password)
    : false;
  if (!user || !passwordMatch) {
    throw new AppError(401, "Invalid email or password");
  }

  const token = jwt.sign({ id: user.id, role: user.role }, config.jwtSecret, {
    expiresIn: config.jwtExpiresIn as SignOptions["expiresIn"],
  });

  return {
    token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    },
  };
};

export const authService = {
  signupUser,
  loginUser,
};

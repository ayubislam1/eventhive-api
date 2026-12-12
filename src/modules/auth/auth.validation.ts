import { z } from "zod";
import { typeError } from "../../utils/validation";

const signupSchema = z.object({
  name: z
    .string({ error: typeError("Name", "string") })
    .trim()
    .min(1, "Name is required")
    .max(100, "Name must be at most 100 characters"),
  email: z
    .email({ error: "A valid email is required" })
    .max(150, "Email must be at most 150 characters"),
  password: z
    .string({ error: typeError("Password", "string") })
    .min(6, "Password must be at least 6 characters"),
  role: z
    .enum(["attendee", "organizer"], {
      error: "Role must be either attendee or organizer",
    })
    .optional(),
});

const loginSchema = z.object({
  email: z.email({ error: "A valid email is required" }),
  password: z
    .string({ error: typeError("Password", "string") })
    .min(1, "Password is required"),
});

export const authValidation = {
  signupSchema,
  loginSchema,
};

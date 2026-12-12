import { z } from "zod";
import { authValidation } from "./auth.validation";

export type SignupPayload = z.infer<typeof authValidation.signupSchema>;
export type LoginPayload = z.infer<typeof authValidation.loginSchema>;

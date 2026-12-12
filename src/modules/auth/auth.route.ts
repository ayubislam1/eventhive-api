import { Router } from "express";
import { authController } from "./auth.controller";
import { validateRequest } from "../../middleware/validateRequest";
import { authValidation } from "./auth.validation";

const router = Router();

router.post(
  "/signup",
  validateRequest(authValidation.signupSchema),
  authController.signup,
);
router.post(
  "/login",
  validateRequest(authValidation.loginSchema),
  authController.login,
);

export const authRouter = router;

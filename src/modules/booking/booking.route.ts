import { Router } from "express";
import { bookingController } from "./booking.controller";
import { authMiddleware } from "../../middleware/auth";
import { validateRequest } from "../../middleware/validateRequest";
import { bookingValidation } from "./booking.validation";
import { idParamSchema } from "../../utils/validation";
import { UserRoles } from "../../types";

const router = Router();

router.post(
  "/",
  authMiddleware(UserRoles.ATTENDEE, UserRoles.ORGANIZER),
  validateRequest(bookingValidation.createBookingSchema),
  bookingController.createBooking,
);
router.get(
  "/",
  authMiddleware(UserRoles.ATTENDEE, UserRoles.ORGANIZER),
  bookingController.getMyBookings,
);
router.patch(
  "/:id/cancel",
  authMiddleware(UserRoles.ATTENDEE, UserRoles.ORGANIZER),
  validateRequest(idParamSchema, "params"),
  bookingController.cancelBooking,
);

export const bookingRouter = router;

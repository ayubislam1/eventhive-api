import { Router } from "express";
import { eventController } from "./event.controller";
import { authMiddleware } from "../../middleware/auth";
import { validateRequest } from "../../middleware/validateRequest";
import { eventValidation } from "./event.validation";
import { idParamSchema } from "../../utils/validation";
import { UserRoles } from "../../types";

const router = Router();

router.post(
  "/",
  authMiddleware(UserRoles.ORGANIZER),
  validateRequest(eventValidation.createEventSchema),
  eventController.createEvent,
);
router.get("/", eventController.getAllEvents);
router.get(
  "/:id",
  validateRequest(idParamSchema, "params"),
  eventController.getSingleEvent,
);
router.patch(
  "/:id",
  authMiddleware(UserRoles.ORGANIZER),
  validateRequest(idParamSchema, "params"),
  validateRequest(eventValidation.updateEventSchema),
  eventController.updateEvent,
);
router.delete(
  "/:id",
  authMiddleware(UserRoles.ORGANIZER),
  validateRequest(idParamSchema, "params"),
  eventController.deleteEvent,
);

export const eventRouter = router;

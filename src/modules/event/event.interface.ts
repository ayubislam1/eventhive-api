import { z } from "zod";
import { eventValidation } from "./event.validation";

export type CreateEventPayload = z.infer<
  typeof eventValidation.createEventSchema
>;
export type UpdateEventPayload = z.infer<
  typeof eventValidation.updateEventSchema
>;

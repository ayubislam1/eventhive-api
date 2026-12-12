import { z } from "zod";
import { bookingValidation } from "./booking.validation";

export type CreateBookingPayload = z.infer<
  typeof bookingValidation.createBookingSchema
>;

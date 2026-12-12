import { z } from "zod";
import { typeError } from "../../utils/validation";

const requiredText = (field: string, max?: number) => {
  const schema = z
    .string({ error: typeError(field, "string") })
    .trim()
    .min(1, `${field} is required`);
  return max
    ? schema.max(max, `${field} must be at most ${max} characters`)
    : schema;
};

const eventFields = {
  title: requiredText("Title", 255),
  description: requiredText("Description"),
  category: requiredText("Category", 100),
  date: z
    .string({ error: typeError("Date", "string") })
    .refine(
      (value) => !Number.isNaN(Date.parse(value)),
      "Date must be a valid date",
    )
    .transform((value) => new Date(value)),
  location: requiredText("Location", 255),
  total_seats: z
    .number({ error: typeError("Total seats", "number") })
    .int("Total seats must be an integer")
    .min(1, "Total seats must be greater than 0")
    .max(2147483647, "Total seats is too large"),
  price: z
    .number({ error: typeError("Price", "number") })
    .min(0, "Price must be 0 or greater")
    .max(99999999.99, "Price is too large"),
};

const createEventSchema = z.object(eventFields);

const updateEventSchema = z
  .object({
    title: eventFields.title.optional(),
    description: eventFields.description.optional(),
    category: eventFields.category.optional(),
    date: eventFields.date.optional(),
    location: eventFields.location.optional(),
    total_seats: eventFields.total_seats.optional(),
    price: eventFields.price.optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    error: "At least one field is required to update",
  });

export const eventValidation = {
  createEventSchema,
  updateEventSchema,
};

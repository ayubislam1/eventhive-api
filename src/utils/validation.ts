import { z } from "zod";

export const typeError =
  (field: string, type: string) => (issue: { input?: unknown }) =>
    issue.input === undefined
      ? `${field} is required`
      : `${field} must be a ${type}`;

export const idParamSchema = z.object({
  id: z
    .string({ error: "Invalid id" })
    .refine(
      (value) => /^[1-9]\d{0,9}$/.test(value) && Number(value) <= 2147483647,
      "Invalid id",
    ),
});

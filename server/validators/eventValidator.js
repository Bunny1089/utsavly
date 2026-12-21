import { z } from "zod";

export const createEventSchema = z.object({
  type: z.enum(["wedding", "birthday", "community"]),
  title: z.string().trim().min(2, "Title must be at least 2 characters").max(255),
  date: z
    .string()
    .trim()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Date must be in YYYY-MM-DD format"),
  city: z.string().trim().min(1, "City is required").max(100),
  guest_count: z
    .number({ invalid_type_error: "Guest count must be a number" })
    .int("Guest count must be an integer")
    .min(1, "Guest count must be at least 1"),
  total_budget: z
    .number({ invalid_type_error: "Total budget must be a valid number" })
    .finite("Total budget must be a valid number")
    .min(0, "Total budget cannot be negative"),
  theme: z.string().trim().max(100).optional(),
  culture: z.string().trim().max(100).optional(),
  priorities: z.array(z.string().trim().min(1)).optional().default([]),
});

export const updateEventSchema = createEventSchema
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field must be provided for update",
  });

export const listEventsQuerySchema = z.object({
  page: z.coerce.number().int().min(1, "Page must be at least 1").default(1),
  limit: z.coerce
    .number()
    .int()
    .min(1, "Limit must be at least 1")
    .max(100, "Limit cannot exceed 100")
    .default(50),
});

import { z } from "zod";

export const createBudgetItemSchema = z.object({
  category: z.string().trim().min(1, "Category is required").max(100),
  planned: z.coerce
    .number()
    .finite("Planned amount must be a valid number")
    .min(0, "Planned amount cannot be negative"),
  actual: z.coerce
    .number()
    .finite("Actual amount must be a valid number")
    .min(0, "Actual amount cannot be negative")
    .optional()
    .default(0),
  notes: z.string().trim().max(1000).optional(),
});

export const updateBudgetItemSchema = z
  .object({
    category: z.string().trim().min(1).max(100).optional(),
    planned: z.coerce
      .number()
      .finite("Planned amount must be a valid number")
      .min(0, "Planned amount cannot be negative")
      .optional(),
    actual: z.coerce
      .number()
      .finite("Actual amount must be a valid number")
      .min(0, "Actual amount cannot be negative")
      .optional(),
    notes: z.string().trim().max(1000).optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field must be provided for update",
  });

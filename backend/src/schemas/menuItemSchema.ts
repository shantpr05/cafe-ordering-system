import { z } from "zod";

const positiveId = z.number().int().positive().max(2147483647);
export const menuItemIdSchema = z.string().regex(/^\d+$/).transform(Number).pipe(positiveId);

// DECIMAL(10,2): up to eight integer digits and two fractional digits.
const priceSchema = z.union([z.number(), z.string()])
  .transform(value => String(value).trim())
  .pipe(z.string().regex(/^\d{1,8}(\.\d{1,2})?$/, "Invalid price")
    .refine(value => Number(value) > 0, "Price must be greater than zero"));

export const createMenuItemSchema = z.object({
  categoryId: positiveId,
  name: z.string().trim().min(1).max(150),
  description: z.string().trim().nullable().optional(),
  price: priceSchema,
  isAvailable: z.boolean().optional(),
}).strict();

export const updateMenuItemSchema = createMenuItemSchema.partial()
  .refine(data => Object.keys(data).length > 0, "At least one field is required");

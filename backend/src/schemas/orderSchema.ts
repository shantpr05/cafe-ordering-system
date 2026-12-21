
import { z } from "zod";

const positiveId = z.number().int().positive().max(2147483647);

const orderItemSchema = z.object({
  menuItemId: positiveId,
  quantity: z.number().int().positive().max(2147483647),
}).strict();

export const createOrderSchema = z.object({
  customerName: z.string().trim().min(1).max(100),
  items: z.array(orderItemSchema).min(1),
}).strict();

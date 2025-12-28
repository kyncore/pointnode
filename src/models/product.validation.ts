// src/validations/v1/product.validation.ts
import { z } from 'zod';

export const ProductSchema = z.object({
  product_id: z.string().min(1, "product_id is required"),
  request_id: z.string().min(1, "request_id is required"),
  user_id: z.string().min(1, "user_id is required"),
  name: z.string().optional(),
  price: z.number().optional(),
  description: z.string().optional(),
});
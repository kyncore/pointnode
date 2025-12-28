import { z } from 'zod';

export const CreateProductSchema = z.object({
    product_id: z.string().min(1),
    request_id: z.string().min(1),
    user_id: z.string().min(1),
});
export type CreateProductInput = z.infer<typeof CreateProductSchema>;
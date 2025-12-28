import { z } from 'zod';

export const CreatePaymentSchema = z.object({
    request_id: z.string().length(36),
    payment_amount: z.number().int().min(1).max(999999),
    topup_amount: z.number().int().min(1).max(999999),
    money_id: z.string().length(36),
});

export type CreatePaymentInput = z.infer<typeof CreatePaymentSchema>;

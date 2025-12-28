import { z } from 'zod';

export const RequestInfoSchema = z.object({
    request_id: z.string().min(1),
});

export type RequestInfoInput = z.infer<typeof RequestInfoSchema>;

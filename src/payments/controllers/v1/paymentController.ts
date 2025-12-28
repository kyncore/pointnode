import { Request, Response } from 'express';
import { createPayment } from '@/src/payments/paymentService';

export const PaymentController = {
    create: async (req: Request, res: Response) => {
        try {
            const result = await createPayment(req.body);
            return res.status(result.result === 1 ? 200 : 400).json(result);
        } catch (err) {
            console.error('PAYMENT CONTROLLER ERROR:', err);
            return res.status(500).json({
                result: 0,
                message: 'Internal Server Error',
            });
        }
    },
};

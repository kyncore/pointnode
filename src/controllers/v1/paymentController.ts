// src/controllers/v1/payment.controller.ts
import { Request, Response } from 'express';
import { BaseController } from './baseController';
import { PaymentData } from '@/src/types/v1/payment.types';
import { successResponse } from '@/util/response.util';
import { PaymentResponse } from '@/src/response/v1/payment.response';
export class PaymentController extends BaseController {
  async createPayment(req: Request, res: Response) {
    try {
      const { payment_amount, topup_amount } = req.body;

      const payment: PaymentData = {
        payment_tranx_id: 'pay_123',
        topup_tranx_id: 'top_123',
        payment_amount,
        topup_amount,
        payment_done_at: new Date().toISOString(),
        topup_done_at: new Date().toISOString(),
      };

      const response: PaymentResponse = successResponse(payment, 'Payment successful');

      return res.json(response);
    } catch (err: unknown) {
      return this.sendError(res, err);
    }
  }
}

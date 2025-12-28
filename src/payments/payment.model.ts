import { randomUUID } from 'crypto';
import { PaymentRepository } from './payment.repository';
import { CreatePaymentInput } from './payment.validation';

export const PaymentModel = {
    async create(input: CreatePaymentInput) {
        const now = new Date().toISOString();

        const payment = {
            payment_tranx_id: randomUUID(),
            topup_tranx_id: randomUUID(),
            request_id: input.request_id,
            money_id: input.money_id,
            payment_amount: input.payment_amount,
            topup_amount: input.topup_amount,
            payment_done_at: now,
            topup_done_at: now,
            created_at: now,
        };

        return PaymentRepository.insert(payment);
    },
};
